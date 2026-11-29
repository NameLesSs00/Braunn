// ─── Business Date ────────────────────────────────────────────────────────────

export interface BusinessDate {
  currentBusinessDate: string              // e.g. "2026-09-19"
  lastClosedBusinessDate: string | null    // null before first night audit rollover
}
