import { randomUUID } from "crypto"
import {
  INTERACTION_LABELS,
  parseSurveyProgress,
  selectedInteractionTypes,
  parseSurveySubmission,
  surveyMailRecipients,
  surveyMailText,
  surveyReport,
  surveyWorkbookXml,
  type SurveyInput,
} from "@/lib/platform/endyear-survey"
import { sendMailTo } from "@/lib/platform/inquiry-mail"
import {
  isMysqlConfigured,
  isMysqlConnectError,
  mysqlInsertEndyearSurvey,
  mysqlListEndyearSurveys,
  mysqlListEndyearSurveySessions,
  mysqlUpsertEndyearSurveyProgress,
} from "@/lib/platform/mysql"

export function surveyHostIsTest(request: Request, flagged: boolean) {
  if (flagged) return true
  const host = (request.headers.get("host") || "").toLowerCase()
  return host.includes("localhost") || host.startsWith("127.0.0.1")
}

async function mailSurvey(input: {
  isTest: boolean
  data: SurveyInput
  responseId: string
  submittedAt: string
}) {
  const types = selectedInteractionTypes({
    interactionType: input.data.interactionType,
    branchAnswers: input.data.branchAnswers,
  })
  return sendMailTo({
    to: surveyMailRecipients(input.isTest),
    subject: `${input.isTest ? "[TEST] " : ""}Customer feedback 2026 — ${types.map((type) => INTERACTION_LABELS[type]).join(", ")}`,
    text: surveyMailText({
      ...input.data,
      isTest: input.isTest,
      responseId: input.responseId,
      submittedAt: input.submittedAt,
    }),
    replyTo: input.data.followUpConsent && input.data.contactMethod === "email" ? input.data.contactValue : undefined,
  })
}

export async function handleEndyearSurveyPost(request: Request) {
  const parsed = parseSurveySubmission(await request.json().catch(() => ({})))
  if (!parsed.ok) return Response.json({ success: false, message: parsed.message }, { status: 400 })
  const isTest = surveyHostIsTest(request, parsed.data.isTest === true)
  if (isMysqlConfigured()) {
    try {
      const row = await mysqlInsertEndyearSurvey({ ...parsed.data, isTest, sessionId: parsed.data.sessionId })
      const mailed = await mailSurvey({
        isTest,
        data: parsed.data,
        responseId: row.responseId,
        submittedAt: row.submittedAt,
      })
      if (!mailed.sent) console.error("[survey-mail]", mailed.reason)
      return Response.json({ success: true, data: { responseId: row.responseId } })
    } catch (error) {
      console.error("[survey]", error)
    }
  }
  const responseId = randomUUID()
  const submittedAt = new Date().toISOString()
  const mailed = await mailSurvey({ isTest, data: parsed.data, responseId, submittedAt })
  if (!mailed.sent) {
    return Response.json({ success: false, message: "Could not send the survey right now." }, { status: 503 })
  }
  return Response.json({ success: true, data: { responseId } })
}

export async function handleEndyearSurveyProgress(request: Request) {
  const parsed = parseSurveyProgress(await request.json().catch(() => ({})))
  if (!parsed.ok) return Response.json({ success: false }, { status: 400 })
  if (!isMysqlConfigured()) return Response.json({ success: true })
  const isTest = surveyHostIsTest(request, parsed.data.isTest === true)
  try {
    await mysqlUpsertEndyearSurveyProgress({ ...parsed.data, isTest })
    return Response.json({ success: true })
  } catch (error) {
    if (isMysqlConnectError(error)) return Response.json({ success: true })
    return Response.json({ success: false }, { status: 500 })
  }
}

export async function handleEndyearSurveyAdminGet(request: Request) {
  const incoming = new URL(request.url)
  const format = incoming.searchParams.get("format")
  if (!isMysqlConfigured()) {
    if (format === "xls" || incoming.pathname.endsWith(".xls")) {
      const xml = surveyWorkbookXml([], [])
      const stamp = new Date().toISOString().slice(0, 10)
      return new Response(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.ms-excel; charset=utf-8",
          "Content-Disposition": `attachment; filename="customer-survey-2026-${stamp}.xls"`,
          "Cache-Control": "private, no-store",
        },
      })
    }
    return Response.json({ success: true, data: [], sessions: [], report: surveyReport([]) })
  }
  const includeTests = incoming.searchParams.get("tests") === "1"
  const [rows, sessions] = await Promise.all([
    mysqlListEndyearSurveys().catch(() => []),
    mysqlListEndyearSurveySessions().catch(() => []),
  ])
  if (format === "xls") {
    const visibleRows = includeTests ? rows : rows.filter((row) => !row.isTest)
    const visibleSessions = includeTests ? sessions : sessions.filter((session) => !session.isTest)
    const xml = surveyWorkbookXml(visibleRows, visibleSessions)
    const stamp = new Date().toISOString().slice(0, 10)
    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.ms-excel; charset=utf-8",
        "Content-Disposition": `attachment; filename="customer-survey-2026-${stamp}.xls"`,
        "Cache-Control": "private, no-store",
      },
    })
  }
  return Response.json({ success: true, data: rows, sessions, report: surveyReport(rows, sessions) })
}
