export const SURVEY_YEAR = 2026
export const SURVEY_VERSION = "2026.1"

export const INTERACTION_TYPES = ["purchase", "installation", "maintenance", "other"] as const
export type InteractionType = (typeof INTERACTION_TYPES)[number]

export const RATINGS = [
  "very_dissatisfied",
  "dissatisfied",
  "neither",
  "satisfied",
  "very_satisfied",
  "not_applicable",
] as const
export type Rating = (typeof RATINGS)[number]

export const CONTACT_METHODS = ["email", "phone", "whatsapp"] as const
export type ContactMethod = (typeof CONTACT_METHODS)[number]

export const COMPLETION_OPTIONS = ["yes", "no", "not_sure"] as const
export type CompletionOption = (typeof COMPLETION_OPTIONS)[number]

export const RESOLUTION_OPTIONS = ["yes", "partly", "no", "not_sure"] as const
export type ResolutionOption = (typeof RESOLUTION_OPTIONS)[number]

export const DELIVERY_TIME_OPTIONS = ["yes", "partly", "no"] as const
export type DeliveryTimeOption = (typeof DELIVERY_TIME_OPTIONS)[number]

export const GOODS_CONDITION_OPTIONS = ["good", "damaged", "incomplete", "mixed"] as const
export type GoodsConditionOption = (typeof GOODS_CONDITION_OPTIONS)[number]

export const INTERACTION_LABELS: Record<InteractionType, string> = {
  purchase: "Equipment purchase",
  installation: "Installation",
  maintenance: "Maintenance or repair",
  other: "Other experience",
}

export const RATING_LABELS: Record<Rating, string> = {
  very_dissatisfied: "Very dissatisfied",
  dissatisfied: "Dissatisfied",
  neither: "Neither satisfied nor dissatisfied",
  satisfied: "Satisfied",
  very_satisfied: "Very satisfied",
  not_applicable: "Not applicable",
}

export const RATING_SCORE: Record<Rating, number | null> = {
  very_dissatisfied: 1,
  dissatisfied: 2,
  neither: 3,
  satisfied: 4,
  very_satisfied: 5,
  not_applicable: null,
}

export const CONTACT_METHOD_LABELS: Record<ContactMethod, string> = {
  email: "Email",
  phone: "Phone",
  whatsapp: "WhatsApp",
}

export const DELIVERY_TIME_LABELS: Record<DeliveryTimeOption, string> = {
  yes: "On time",
  partly: "Some on time",
  no: "Late",
}

export const GOODS_CONDITION_LABELS: Record<GoodsConditionOption, string> = {
  good: "Good condition",
  damaged: "Damaged",
  incomplete: "Incomplete",
  mixed: "Mixed",
}

export const SURVEY_LIVE_INBOXES = [
  "sales@microvisione.com",
  "info@microvisione.com",
  "mohamed@microvisione.com",
  "it@microvisione.com",
]

export const SURVEY_TEST_INBOXES = ["it@microvisione.com"]

export type BranchAnswers = {
  purchase_process?: Rating
  purchase_information?: Rating
  purchase_delivery?: Rating
  installation_process?: Rating
  installation_explanation?: Rating
  installation_completed?: CompletionOption
  maintenance_response_time?: Rating
  maintenance_handling?: Rating
  maintenance_resolved?: ResolutionOption
  other_improve?: string
  unresolved?: string
  would_refer?: "yes" | "no"
  client_name?: string
  delivery_on_time?: DeliveryTimeOption
  goods_condition?: GoodsConditionOption
  interaction_types?: InteractionType[]
}

export type SurveyResponse = {
  _id: string
  responseId: string
  submittedAt: string
  surveyYear: number
  surveyVersion: string
  interactionType: InteractionType
  equipmentReference: string
  overallRating: Rating
  branchAnswers: BranchAnswers
  comment: string
  followUpConsent: boolean
  contactMethod: ContactMethod | ""
  contactValue: string
  isTest: boolean
}

export type SurveyInput = {
  interactionType: InteractionType
  equipmentReference?: string
  overallRating: Rating
  branchAnswers?: BranchAnswers
  comment?: string
  followUpConsent: boolean
  contactMethod?: ContactMethod | ""
  contactValue?: string
  isTest?: boolean
  sessionId?: string
}

export type SurveySession = {
  sessionId: string
  screen: string
  maxStep: number
  isTest: boolean
  startedAt: string
  lastSeenAt: string
  completedAt: string
}

export const SURVEY_FUNNEL = [
  { step: 0, id: "welcome", label: "Opened the survey" },
  { step: 1, id: "interaction", label: "Chose what this is based on" },
  { step: 2, id: "context", label: "Named equipment or service" },
  { step: 3, id: "overall", label: "Gave an overall rating" },
  { step: 4, id: "branch", label: "Answered follow-up questions" },
  { step: 5, id: "comment", label: "Reached the improvement question" },
  { step: 6, id: "refer", label: "Reached the referral question" },
  { step: 7, id: "submitted", label: "Sent the response" },
] as const

const FUNNEL_SCREEN_STEP: Record<string, number> = {
  welcome: 0,
  interaction: 1,
  context: 2,
  overall: 3,
  client: 2,
  rating: 4,
  completed: 4,
  resolved: 4,
  ontime: 4,
  condition: 4,
  comment: 5,
  refer: 6,
  submitted: 7,
}

const IN_PROGRESS_MS = 20 * 60 * 1000

function asString(value: unknown, max: number) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max)
}

function isRating(value: unknown): value is Rating {
  return RATINGS.includes(value as Rating) && value !== "not_applicable"
}

function isInteraction(value: unknown): value is InteractionType {
  return INTERACTION_TYPES.includes(value as InteractionType)
}

export function selectedInteractionTypes(row: { interactionType?: InteractionType; branchAnswers?: BranchAnswers }) {
  const listed = row.branchAnswers?.interaction_types
  if (Array.isArray(listed) && listed.length) {
    return INTERACTION_TYPES.filter((type) => listed.includes(type))
  }
  return isInteraction(row.interactionType) ? [row.interactionType] : []
}

export function parseInteractionTypes(input: Record<string, unknown>, branch: Record<string, unknown>) {
  const fromList = Array.isArray(input.interactionTypes) ? input.interactionTypes : Array.isArray(branch.interaction_types) ? branch.interaction_types : []
  const picked = INTERACTION_TYPES.filter((type) => fromList.includes(type))
  if (picked.length) return picked
  return isInteraction(input.interactionType) ? [input.interactionType] : []
}

export function parseSurveySubmission(body: unknown): { ok: true; data: SurveyInput } | { ok: false; message: string } {
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>
  const branch = (input.branchAnswers && typeof input.branchAnswers === "object" ? input.branchAnswers : {}) as Record<string, unknown>
  const types = parseInteractionTypes(input, branch)
  const interactionType = types[0]
  if (!interactionType) return { ok: false, message: "Select what this response is based on." }
  const overallRating = input.overallRating
  if (!isRating(overallRating)) return { ok: false, message: "Select how satisfied you were overall." }
  const branchAnswers: BranchAnswers = { interaction_types: types }
  if (types.includes("purchase")) {
    if (!isRating(branch.purchase_process) || !isRating(branch.purchase_information) || !isRating(branch.purchase_delivery)) {
      return { ok: false, message: "Answer each purchase question." }
    }
    branchAnswers.purchase_process = branch.purchase_process
    branchAnswers.purchase_information = branch.purchase_information
    branchAnswers.purchase_delivery = branch.purchase_delivery
    if (!DELIVERY_TIME_OPTIONS.includes(branch.delivery_on_time as DeliveryTimeOption)) {
      return { ok: false, message: "Say whether deliveries were on time." }
    }
    if (!GOODS_CONDITION_OPTIONS.includes(branch.goods_condition as GoodsConditionOption)) {
      return { ok: false, message: "Say what condition the goods were received in." }
    }
    branchAnswers.delivery_on_time = branch.delivery_on_time as DeliveryTimeOption
    branchAnswers.goods_condition = branch.goods_condition as GoodsConditionOption
  }
  if (types.includes("installation")) {
    if (!isRating(branch.installation_process) || !isRating(branch.installation_explanation)) {
      return { ok: false, message: "Answer each installation question." }
    }
    if (!COMPLETION_OPTIONS.includes(branch.installation_completed as CompletionOption)) {
      return { ok: false, message: "Say whether the installation was completed." }
    }
    branchAnswers.installation_process = branch.installation_process
    branchAnswers.installation_explanation = branch.installation_explanation
    branchAnswers.installation_completed = branch.installation_completed as CompletionOption
  }
  if (types.includes("maintenance")) {
    if (!isRating(branch.maintenance_response_time) || !isRating(branch.maintenance_handling)) {
      return { ok: false, message: "Answer each maintenance question." }
    }
    if (!RESOLUTION_OPTIONS.includes(branch.maintenance_resolved as ResolutionOption)) {
      return { ok: false, message: "Say whether the issue was resolved." }
    }
    branchAnswers.maintenance_response_time = branch.maintenance_response_time
    branchAnswers.maintenance_handling = branch.maintenance_handling
    branchAnswers.maintenance_resolved = branch.maintenance_resolved as ResolutionOption
  }
  if (types.includes("other")) {
    branchAnswers.other_improve = asString(branch.other_improve, 500)
    if (!branchAnswers.other_improve) return { ok: false, message: "Describe what this response is based on." }
  }
  const followUpConsent = input.followUpConsent === true
  const contactMethod = CONTACT_METHODS.includes(input.contactMethod as ContactMethod)
    ? (input.contactMethod as ContactMethod)
    : ""
  const contactValue = asString(input.contactValue, 160)
  if (followUpConsent && (!contactMethod || !contactValue)) {
    return { ok: false, message: "Enter how we should contact you." }
  }
  if (followUpConsent && contactMethod === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) {
    return { ok: false, message: "Enter a valid email address." }
  }
  const clientName = asString(branch.client_name || input.clientName, 160)
  if (!clientName) return { ok: false, message: "Enter the name of the client." }
  branchAnswers.client_name = clientName
  if (branch.would_refer !== "yes" && branch.would_refer !== "no") {
    return { ok: false, message: "Say whether you would refer us to a client." }
  }
  branchAnswers.would_refer = branch.would_refer
  return {
    ok: true,
    data: {
      interactionType,
      equipmentReference: asString(input.equipmentReference, 160),
      overallRating,
      branchAnswers,
      comment: asString(input.comment, 500),
      followUpConsent,
      contactMethod: followUpConsent ? contactMethod : "",
      contactValue: followUpConsent ? contactValue : "",
      isTest: input.isTest === true,
      sessionId: asString(input.sessionId, 64),
    },
  }
}

export function parseSurveyProgress(body: unknown): { ok: true; data: { sessionId: string; screen: string; step: number; isTest: boolean; completed: boolean } } | { ok: false } {
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>
  const sessionId = asString(input.sessionId, 64)
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(sessionId)) return { ok: false }
  const screen = asString(input.screen, 40).replace(/[^a-z0-9_-]/gi, "") || "welcome"
  const mapped = FUNNEL_SCREEN_STEP[screen]
  const step = Number.isFinite(Number(input.step)) ? Math.max(0, Math.min(20, Math.floor(Number(input.step)))) : mapped ?? 0
  return {
    ok: true,
    data: {
      sessionId,
      screen,
      step: mapped ?? step,
      isTest: input.isTest === true,
      completed: input.completed === true || screen === "submitted",
    },
  }
}

export function surveyMailRecipients(isTest: boolean) {
  return isTest ? SURVEY_TEST_INBOXES : SURVEY_LIVE_INBOXES
}

export function surveyMailText(row: SurveyInput & { responseId: string; submittedAt: string }) {
  const branch = row.branchAnswers || {}
  const lines = [
    row.isTest ? "TEST submission — not a live client response." : "Customer Experience Survey 2026",
    `Reference: ${row.responseId}`,
    `Submitted: ${row.submittedAt}`,
    `Interaction: ${selectedInteractionTypes(row).map((type) => INTERACTION_LABELS[type]).join(", ")}`,
    row.equipmentReference ? `Equipment or service: ${row.equipmentReference}` : "Equipment or service: not given",
    `Overall satisfaction: ${RATING_LABELS[row.overallRating]}`,
    "",
    "Branch answers:",
    ...Object.entries(branch)
      .filter(([key]) => key !== "interaction_types")
      .map(([key, value]) => `- ${key}: ${value || ""}`),
    "",
    row.comment ? `Improvement comment: ${row.comment}` : "Improvement comment: none",
    `Would refer us to a client: ${branch.would_refer === "yes" ? "Yes" : branch.would_refer === "no" ? "No" : "not given"}`,
  ]
  if (row.followUpConsent) {
    lines.push(`Follow-up consent: Yes`, `Contact: ${row.contactMethod} ${row.contactValue}`)
  }
  return lines.join("\n")
}

function nairobiStamp(value: string) {
  if (!value) return ""
  return new Date(value).toLocaleString("en-KE", { timeZone: "Africa/Nairobi", dateStyle: "medium", timeStyle: "short" })
}

function funnelLabel(screen: string, step: number) {
  const match = SURVEY_FUNNEL.find((item) => item.id === screen) || SURVEY_FUNNEL.find((item) => item.step === step)
  return match?.label || screen || "Unknown step"
}

export function surveyReport(rows: SurveyResponse[], sessions: SurveySession[] = []) {
  const live = rows.filter((row) => !row.isTest)
  const byType = INTERACTION_TYPES.map((type) => {
    const group = live.filter((row) => selectedInteractionTypes(row).includes(type))
    const scores = group
      .map((row) => RATING_SCORE[row.overallRating])
      .filter((score): score is number => score != null)
    const satisfied = scores.filter((score) => score >= 4).length
    const notApplicable = group.filter((row) => row.overallRating === "not_applicable").length
    const distribution = RATINGS.filter((rating) => rating !== "not_applicable").map((rating) => ({
      rating,
      label: RATING_LABELS[rating],
      count: group.filter((row) => row.overallRating === rating).length,
    }))
    const unresolved = group.filter((row) => {
      if (type === "installation") return row.branchAnswers.installation_completed === "no"
      if (type === "maintenance") {
        return row.branchAnswers.maintenance_resolved === "no" || row.branchAnswers.maintenance_resolved === "partly"
      }
      return false
    }).length
    return {
      type,
      label: INTERACTION_LABELS[type],
      responses: group.length,
      scored: scores.length,
      satisfiedPercent: scores.length ? Math.round((satisfied / scores.length) * 100) : 0,
      notApplicable,
      unresolved,
      distribution,
    }
  })
  const allScores = live
    .map((row) => RATING_SCORE[row.overallRating])
    .filter((score): score is number => score != null)
  const overallDistribution = RATINGS.filter((rating) => rating !== "not_applicable").map((rating) => ({
    rating,
    label: RATING_LABELS[rating],
    count: live.filter((row) => row.overallRating === rating).length,
  }))
  const referYes = live.filter((row) => row.branchAnswers.would_refer === "yes").length
  const referNo = live.filter((row) => row.branchAnswers.would_refer === "no").length
  const now = Date.now()
  const started = sessions.length
  const completed = sessions.filter((session) => session.completedAt).length
  const inProgress = sessions.filter((session) => !session.completedAt && now - new Date(session.lastSeenAt).getTime() <= IN_PROGRESS_MS).length
  const dropped = sessions.filter((session) => !session.completedAt && now - new Date(session.lastSeenAt).getTime() > IN_PROGRESS_MS)
  const churnPercent = started ? Math.round((dropped.length / started) * 100) : 0
  const funnel = SURVEY_FUNNEL.map((item) => ({
    ...item,
    reached: sessions.filter((session) => session.maxStep >= item.step).length,
  }))
  return {
    total: live.length,
    tests: rows.length - live.length,
    byType,
    avgScore: allScores.length ? Math.round((allScores.reduce((sum, score) => sum + score, 0) / allScores.length) * 10) / 10 : 0,
    overallDistribution,
    referYes,
    referNo,
    started,
    completedSessions: completed,
    inProgress,
    dropped: dropped.length,
    churnPercent,
    funnel,
    droppedSessions: dropped.slice(0, 80).map((session) => ({
      sessionId: session.sessionId,
      lastScreen: funnelLabel(session.screen, session.maxStep),
      startedAt: session.startedAt,
      lastSeenAt: session.lastSeenAt,
    })),
  }
}

function xmlEscape(value: string) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function excelSheet(name: string, header: string[], rows: string[][]) {
  const table = [header, ...rows]
    .map(
      (row) =>
        `<Row>${row.map((cell) => `<Cell><Data ss:Type="String">${xmlEscape(cell)}</Data></Cell>`).join("")}</Row>`,
    )
    .join("")
  return `<Worksheet ss:Name="${xmlEscape(name)}"><Table>${table}</Table></Worksheet>`
}

function branchCell(row: SurveyResponse, key: keyof BranchAnswers) {
  const value = row.branchAnswers[key]
  if (!value) return ""
  return RATING_LABELS[value as Rating] || String(value)
}

export function surveyWorkbookXml(rows: SurveyResponse[], sessions: SurveySession[] = []) {
  const report = surveyReport(rows, sessions)
  const responses = rows.map((row) => [
    nairobiStamp(row.submittedAt),
    row.isTest ? "Test" : "Live",
    selectedInteractionTypes(row).map((type) => INTERACTION_LABELS[type]).join(", "),
    row.branchAnswers.other_improve || "",
    row.branchAnswers.client_name || "",
    row.equipmentReference,
    RATING_LABELS[row.overallRating],
    String(RATING_SCORE[row.overallRating] ?? ""),
    branchCell(row, "purchase_process"),
    branchCell(row, "purchase_information"),
    branchCell(row, "purchase_delivery"),
    row.branchAnswers.delivery_on_time ? DELIVERY_TIME_LABELS[row.branchAnswers.delivery_on_time] : "",
    row.branchAnswers.goods_condition ? GOODS_CONDITION_LABELS[row.branchAnswers.goods_condition] : "",
    branchCell(row, "installation_process"),
    branchCell(row, "installation_explanation"),
    row.branchAnswers.installation_completed || "",
    branchCell(row, "maintenance_response_time"),
    branchCell(row, "maintenance_handling"),
    row.branchAnswers.maintenance_resolved || "",
    row.comment,
    row.branchAnswers.would_refer === "yes" ? "Yes" : row.branchAnswers.would_refer === "no" ? "No" : "",
    row.responseId,
  ])
  const dropped = report.droppedSessions.map((session) => [
    nairobiStamp(session.startedAt),
    nairobiStamp(session.lastSeenAt),
    session.lastScreen,
    session.sessionId,
  ])
  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  ${excelSheet("Summary", ["Metric", "Value"], [
    ["Live responses", String(report.total)],
    ["Test responses", String(report.tests)],
    ["Average rating", report.avgScore ? `${report.avgScore} / 5` : ""],
    ["Would refer — yes", String(report.referYes)],
    ["Would refer — no", String(report.referNo)],
    ["Started filling", String(report.started)],
    ["Completed", String(report.completedSessions)],
    ["Still filling", String(report.inProgress)],
    ["Stopped on the way", String(report.dropped)],
    ["Churn rate", `${report.churnPercent}%`],
  ])}
  ${excelSheet("Responses", [
    "Submitted",
    "Kind",
    "Based on",
    "Other detail",
    "Name of client",
    "Equipment or service",
    "Overall rating",
    "Overall score",
    "Purchase process",
    "Purchase information",
    "Delivery",
    "Deliveries on time",
    "Goods received condition",
    "Installation process",
    "Installation explanation",
    "Installation completed",
    "Maintenance response time",
    "Maintenance handling",
    "Issue resolved",
    "Improvement comment",
    "Would refer",
    "Reference",
  ], responses)}
  ${excelSheet("Funnel", ["Step", "Reached"], report.funnel.map((row) => [row.label, String(row.reached)]))}
  ${excelSheet("Stopped on the way", ["Started", "Last seen", "Last step", "Session"], dropped)}
</Workbook>`
}
