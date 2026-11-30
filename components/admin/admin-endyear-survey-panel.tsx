'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  DELIVERY_TIME_LABELS,
  GOODS_CONDITION_LABELS,
  INTERACTION_LABELS,
  RATING_LABELS,
  selectedInteractionTypes,
  RATING_SCORE,
  surveyReport,
  type DeliveryTimeOption,
  type GoodsConditionOption,
  type SurveyResponse,
  type SurveySession,
} from '@/lib/platform/endyear-survey'

type Payload = {
  data?: SurveyResponse[]
  sessions?: SurveySession[]
  report?: ReturnType<typeof surveyReport>
}

function nairobiWhen(value: string) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' })
}

function detailLines(row: SurveyResponse) {
  return Object.entries(row.branchAnswers || {})
    .filter(([key, value]) => value && key !== 'would_refer' && key !== 'unresolved' && key !== 'other_improve' && key !== 'client_name')
    .map(([key, value]) => {
      const label =
        RATING_LABELS[value as keyof typeof RATING_LABELS] ||
        DELIVERY_TIME_LABELS[value as DeliveryTimeOption] ||
        GOODS_CONDITION_LABELS[value as GoodsConditionOption] ||
        value
      return `${key.replaceAll('_', ' ')}: ${label}`
    })
}

function BarList({
  items,
}: {
  items: Array<{ label: string; count: number }>
}) {
  const max = Math.max(1, ...items.map((item) => item.count))
  return (
    <div className="survey-bars">
      {items.map((item) => (
        <div key={item.label} className="survey-bar-row">
          <span>{item.label}</span>
          <span className="survey-bar-track" aria-hidden="true">
            <span className="survey-bar-fill" style={{ width: `${Math.round((item.count / max) * 100)}%` }} />
          </span>
          <b>{item.count}</b>
        </div>
      ))}
    </div>
  )
}

export function AdminEndyearSurveyPanel({
  initialRows,
  initialSessions,
}: {
  initialRows: SurveyResponse[]
  initialSessions: SurveySession[]
  initialReport: ReturnType<typeof surveyReport>
}) {
  const [rows, setRows] = useState(initialRows)
  const [sessions, setSessions] = useState(initialSessions)
  const [includeTests, setIncludeTests] = useState(false)

  useEffect(() => {
    const timer = window.setInterval(async () => {
      const response = await fetch('/api/admin/endyear-surveys', { cache: 'no-store' }).catch(() => null)
      if (!response?.ok) return
      const payload = await response.json().catch(() => ({})) as Payload
      if (Array.isArray(payload.data)) setRows(payload.data)
      if (Array.isArray(payload.sessions)) setSessions(payload.sessions)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [])

  const visibleRows = includeTests ? rows : rows.filter((row) => !row.isTest)
  const visibleSessions = includeTests ? sessions : sessions.filter((session) => !session.isTest)
  const report = useMemo(
    () => surveyReport(visibleRows, visibleSessions),
    [visibleRows, visibleSessions],
  )
  const tests = rows.filter((row) => row.isTest).length
  const funnelMax = Math.max(1, ...report.funnel.map((row) => row.reached))

  return (
    <div className="admin-survey">
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">Microvision Enterprises Ltd</span>
          <h1>Customer Experience Survey 2026</h1>
          <p className="admin-header-note">
            Charts update as responses come in. Churn is people who started and then stopped for more than 20 minutes.
          </p>
        </div>
        <div className="admin-header-tools">
          <label className="admin-user">
            <input type="checkbox" checked={includeTests} onChange={(event) => setIncludeTests(event.target.checked)} />
            Show tests
          </label>
          <a className="survey-export" href={`/api/admin/endyear-surveys.xls${includeTests ? '?tests=1' : ''}`}>
            Export Excel
          </a>
        </div>
      </header>

      <div className="admin-stats">
        <div><span><b>{report.total}</b><small>Completed responses</small></span></div>
        <div><span><b>{report.started}</b><small>Started filling</small></span></div>
        <div><span><b>{report.dropped}</b><small>Stopped on the way</small></span></div>
        <div><span><b>{report.churnPercent}%</b><small>Churn rate</small></span></div>
        <div><span><b>{report.avgScore ? `${report.avgScore} / 5` : '—'}</b><small>Average rating</small></span></div>
        <div><span><b>{report.referYes}</b><small>Would refer</small></span></div>
        {includeTests ? <div><span><b>{tests}</b><small>Test responses</small></span></div> : null}
        {report.inProgress ? <div><span><b>{report.inProgress}</b><small>Still filling</small></span></div> : null}
      </div>

      <div className="survey-charts">
        <div className="admin-card">
          <div className="card-title">
            <div>
              <h3>Completion funnel</h3>
              <span>How far people got before sending or stopping.</span>
            </div>
          </div>
          <div className="survey-funnel">
            {report.funnel.map((row) => (
              <div key={row.id} className="survey-funnel-row">
                <div>
                  <b>{row.label}</b>
                  <small>{row.reached} people</small>
                </div>
                <span className="survey-bar-track" aria-hidden="true">
                  <span className="survey-bar-fill" style={{ width: `${Math.round((row.reached / funnelMax) * 100)}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="admin-card">
          <div className="card-title">
            <div>
              <h3>Overall ratings</h3>
              <span>Star scores from completed responses.</span>
            </div>
          </div>
          <BarList items={report.overallDistribution.map((row) => ({ label: row.label, count: row.count }))} />
        </div>
        <div className="admin-card">
          <div className="card-title">
            <div>
              <h3>What the response is based on</h3>
              <span>Share of completed feedback by type.</span>
            </div>
          </div>
          <BarList items={report.byType.map((row) => ({ label: row.label, count: row.responses }))} />
        </div>
        <div className="admin-card">
          <div className="card-title">
            <div>
              <h3>Would refer us to a client</h3>
              <span>{report.referYes + report.referNo || 0} answered this question.</span>
            </div>
          </div>
          <BarList items={[{ label: 'Yes', count: report.referYes }, { label: 'No', count: report.referNo }]} />
        </div>
      </div>

      <div className="admin-card">
        <div className="card-title">
          <div>
            <h3>People who stopped on the way</h3>
            <span>Last step they reached. Still filling is excluded until they go quiet for 20 minutes.</span>
          </div>
        </div>
        {report.droppedSessions.length === 0 ? (
          <p className="empty-state">No abandoned surveys yet.</p>
        ) : (
          <div className="survey-table-wrap">
            <table className="survey-table">
              <thead>
                <tr>
                  <th>Started</th>
                  <th>Last seen</th>
                  <th>Stopped at</th>
                </tr>
              </thead>
              <tbody>
                {report.droppedSessions.map((session) => (
                  <tr key={session.sessionId}>
                    <td>{nairobiWhen(session.startedAt)}</td>
                    <td>{nairobiWhen(session.lastSeenAt)}</td>
                    <td>{session.lastScreen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <div className="card-title">
          <div>
            <h3>All responses</h3>
            <span>{visibleRows.length} rows. Export includes every column and the churn sheets.</span>
          </div>
        </div>
        {visibleRows.length === 0 ? (
          <p className="empty-state">No survey responses yet.</p>
        ) : (
          <div className="survey-table-wrap">
            <table className="survey-table">
              <thead>
                <tr>
                  <th>Submitted</th>
                  <th>Client</th>
                  <th>Based on</th>
                  <th>Equipment</th>
                  <th>Overall</th>
                  <th>Details</th>
                  <th>Comment</th>
                  <th>Refer</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.responseId}>
                    <td>
                      {nairobiWhen(row.submittedAt)}
                      {row.isTest ? <small>Test</small> : null}
                    </td>
                    <td>{row.branchAnswers.client_name || '—'}</td>
                    <td>
                      {selectedInteractionTypes(row).map((type) => INTERACTION_LABELS[type]).join(", ")}
                      {row.branchAnswers.other_improve ? <small>{row.branchAnswers.other_improve}</small> : null}
                    </td>
                    <td>{row.equipmentReference || '—'}</td>
                    <td>
                      {RATING_LABELS[row.overallRating]}
                      <small>{RATING_SCORE[row.overallRating] ? `${RATING_SCORE[row.overallRating]} / 5` : ''}</small>
                    </td>
                    <td>
                      {detailLines(row).length
                        ? detailLines(row).map((line) => <small key={line}>{line}</small>)
                        : '—'}
                    </td>
                    <td>{row.comment || '—'}</td>
                    <td>{row.branchAnswers.would_refer === 'yes' ? 'Yes' : row.branchAnswers.would_refer === 'no' ? 'No' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
