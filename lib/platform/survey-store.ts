import { mkdir, readFile, writeFile } from "fs/promises"
import { tmpdir } from "os"
import { join } from "path"
import type { SurveyResponse, SurveySession } from "@/lib/platform/endyear-survey"

type Store = { rows: SurveyResponse[]; sessions: SurveySession[] }

const g = globalThis as typeof globalThis & { __mvEndyearSurvey?: Store }
const filePath = join(tmpdir(), "microvision-endyear-surveys.json")

function memory(): Store {
  if (!g.__mvEndyearSurvey) g.__mvEndyearSurvey = { rows: [], sessions: [] }
  return g.__mvEndyearSurvey
}

async function readDisk(): Promise<Store> {
  try {
    const payload = JSON.parse(await readFile(filePath, "utf8")) as Store
    return {
      rows: Array.isArray(payload.rows) ? payload.rows : [],
      sessions: Array.isArray(payload.sessions) ? payload.sessions : [],
    }
  } catch {
    return { rows: [], sessions: [] }
  }
}

async function writeDisk(store: Store) {
  await mkdir(tmpdir(), { recursive: true })
  await writeFile(filePath, JSON.stringify(store), "utf8")
}

function mergeRows(primary: SurveyResponse[], extra: SurveyResponse[]) {
  const seen = new Set(primary.map((row) => row.responseId))
  return [...primary, ...extra.filter((row) => !seen.has(row.responseId))].slice(0, 400)
}

function mergeSessions(primary: SurveySession[], extra: SurveySession[]) {
  const seen = new Set(primary.map((row) => row.sessionId))
  return [...primary, ...extra.filter((row) => !seen.has(row.sessionId))].slice(0, 400)
}

export async function rememberSurvey(row: SurveyResponse) {
  const store = memory()
  store.rows = mergeRows([row], store.rows)
  const disk = await readDisk()
  await writeDisk({
    rows: mergeRows(store.rows, disk.rows),
    sessions: mergeSessions(store.sessions, disk.sessions),
  }).catch(() => undefined)
}

export async function rememberSurveySession(session: SurveySession) {
  const store = memory()
  const existing = store.sessions.find((row) => row.sessionId === session.sessionId)
  const next: SurveySession = {
    ...session,
    startedAt: existing?.startedAt || session.startedAt,
    maxStep: Math.max(existing?.maxStep || 0, session.maxStep),
    completedAt: session.completedAt || existing?.completedAt || "",
  }
  store.sessions = mergeSessions([next], store.sessions)
  const disk = await readDisk()
  await writeDisk({
    rows: mergeRows(store.rows, disk.rows),
    sessions: mergeSessions(store.sessions, disk.sessions),
  }).catch(() => undefined)
}

export async function rememberedSurveys() {
  const disk = await readDisk()
  return mergeRows(memory().rows, disk.rows)
}

export async function rememberedSurveySessions() {
  const disk = await readDisk()
  return mergeSessions(memory().sessions, disk.sessions)
}
