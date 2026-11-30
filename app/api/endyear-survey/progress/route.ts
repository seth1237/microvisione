import { handleEndyearSurveyProgress } from "@/lib/api/endyear-survey-http"

export const instant = false

export async function POST(request: Request) {
  return handleEndyearSurveyProgress(request)
}
