import { handleEndyearSurveyPost } from "@/lib/api/endyear-survey-http"

export const instant = false

export async function POST(request: Request) {
  return handleEndyearSurveyPost(request)
}
