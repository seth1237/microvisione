import { handleEndyearSurveyAdminGet } from "@/lib/api/endyear-survey-http"
import { getAdminSession } from "@/lib/platform/auth"

export const instant = false

export async function GET(request: Request) {
  const session = await getAdminSession()
  if (!session) return Response.json({ success: false, message: "Sign in required" }, { status: 401 })
  const url = new URL(request.url)
  url.searchParams.set("format", "xls")
  return handleEndyearSurveyAdminGet(new Request(url, request))
}
