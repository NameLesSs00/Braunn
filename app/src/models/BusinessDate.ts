// ─── Business Date ────────────────────────────────────────────────────────────

export interface BusinessDate {
  currentBusinessDate: string              // e.g. "2026-09-19"
  lastClosedBusinessDate: string | null    // null before first night audit rollover
}

export type BusinessDateStatus = 'Open' | 'Closing' | 'Closed'

export interface BusinessDateHistoryItem {
  id: string
  businessDate: string
  status: BusinessDateStatus
  openedAtUtc: string
  openedByUserId: string | null
  closedAtUtc: string | null
  closedByUserId: string | null
  nightAuditRunId: string | null
}
