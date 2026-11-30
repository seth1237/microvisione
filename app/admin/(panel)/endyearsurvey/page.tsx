export const instant = false

import { AdminEndyearSurveyPanel } from '@/components/admin/admin-endyear-survey-panel'
import { emptySurveyReport, listEndyearSurveyAdmin } from '@/lib/platform/site-data'
import { surveyReport } from '@/lib/platform/endyear-survey'

export default async function AdminEndyearSurveyPage() {
  const { rows, sessions } = await listEndyearSurveyAdmin().catch(() => ({ rows: [], sessions: [] }))
  return (
    <AdminEndyearSurveyPanel
      initialRows={rows}
      initialSessions={sessions}
      initialReport={rows.length || sessions.length ? surveyReport(rows, sessions) : emptySurveyReport}
    />
  )
}
