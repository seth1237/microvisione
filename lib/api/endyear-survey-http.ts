import { accordApiPath } from "@/lib/platform/backend-url"
import {
  INTERACTION_LABELS,
  parseSurveyProgress,
  selectedInteractionTypes,
  parseSurveySubmission,
  surveyMailRecipients,
  surveyMailText,
  surveyReport,
  surveyWorkbookXml,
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

function surveyUnavailable() {
  return Response.json({ success: false, message: "The survey is not available yet." }, { status: 503 })
}

async function surveyViaBackend(request: Request, path: string, init: RequestInit = {}) {
  const url = new URL(accordApiPath(path))
  new URL(request.url).searchParams.forEach((value, key) => {
    if (key === "format") return
    if (!url.searchParams.has(key)) url.searchParams.set(key, value)
  })
  try {
    if (new URL(request.url).host === url.host) return surveyUnavailable()
  } catch {
    return surveyUnavailable()
  }
  const headers = new Headers(init.headers)
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json")
  const cookie = request.headers.get("cookie")
  if (cookie) headers.set("cookie", cookie)
  const forwarded = await fetch(url, {
    method: init.method || request.method,
    headers,
    body: init.body,
    cache: "no-store",
    redirect: "manual",
  }).catch(() => null)
  if (!forwarded) {
    return Response.json({ success: false, message: "Could not save the survey right now." }, { status: 503 })
  }
  const responseHeaders = new Headers()
  responseHeaders.set("content-type", forwarded.headers.get("content-type") || "application/json")
  const disposition = forwarded.headers.get("content-disposition")
  if (disposition) responseHeaders.set("content-disposition", disposition)
  responseHeaders.set("cache-control", "private, no-store")
  return new Response(forwarded.body, { status: forwarded.status, headers: responseHeaders })
}

export function surveyHostIsTest(request: Request, flagged: boolean) {
  if (flagged) return true
  const host = (request.headers.get("host") || "").toLowerCase()
  return host.includes("localhost") || host.startsWith("127.0.0.1")
}

export async function handleEndyearSurveyPost(request: Request) {
  const parsed = parseSurveySubmission(await request.json().catch(() => ({})))
  if (!parsed.ok) return Response.json({ success: false, message: parsed.message }, { status: 400 })
  const isTest = surveyHostIsTest(request, parsed.data.isTest === true)
  if (!isMysqlConfigured()) {
    return surveyViaBackend(request, "/api/endyear-survey", {
      method: "POST",
      body: JSON.stringify({ ...parsed.data, isTest }),
    })
  }
  try {
    const row = await mysqlInsertEndyearSurvey({ ...parsed.data, isTest, sessionId: parsed.data.sessionId })
    const mailed = await sendMailTo({
      to: surveyMailRecipients(isTest),
      subject: `${isTest ? "[TEST] " : ""}Customer feedback 2026 — ${selectedInteractionTypes(row).map((type) => INTERACTION_LABELS[type]).join(", ")}`,
      text: surveyMailText({
        ...parsed.data,
        isTest,
        responseId: row.responseId,
        submittedAt: row.submittedAt,
      }),
      replyTo: row.followUpConsent && row.contactMethod === "email" ? row.contactValue : undefined,
    })
    if (!mailed.sent) console.error("[survey-mail]", mailed.reason)
    return Response.json({ success: true, data: { responseId: row.responseId } })
  } catch (error) {
    console.error("[survey]", error)
    if (isMysqlConnectError(error) || (error as { code?: string }).code === "ER_ACCESS_DENIED_ERROR") {
      return Response.json({ success: false, message: "Could not save the survey right now." }, { status: 503 })
    }
    return Response.json({ success: false, message: "Could not save the survey" }, { status: 500 })
  }
}

export async function handleEndyearSurveyProgress(request: Request) {
  const parsed = parseSurveyProgress(await request.json().catch(() => ({})))
  if (!parsed.ok) return Response.json({ success: false }, { status: 400 })
  const isTest = surveyHostIsTest(request, parsed.data.isTest === true)
  if (!isMysqlConfigured()) {
    return surveyViaBackend(request, "/api/endyear-survey/progress", {
      method: "POST",
      body: JSON.stringify({ ...parsed.data, isTest }),
    })
  }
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
    const path = format === "xls" || incoming.pathname.endsWith(".xls")
      ? "/api/admin/endyear-surveys.xls"
      : "/api/admin/endyear-surveys"
    return surveyViaBackend(request, path)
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
