// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../utils/authUtils', () => ({
  getAccessToken: vi.fn(() => 'test-token'),
  clearAuth: vi.fn(),
}))

vi.mock('../ui/toastFeedback', () => ({
  scheduleAutoErrorToast: vi.fn(),
  scheduleAutoSuccessToast: vi.fn(),
}))

import {
  exportHousekeepingReport,
  getHousekeepingReport,
} from './housekeepingReportsApi'

describe('housekeepingReportsApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('requests the clean-rooms report with filters', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'CleanRooms', totalRooms: 1, rooms: [], productivity: [] },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getHousekeepingReport('cleanRooms', {
      fromDate: '2026-12-01',
      toDate: '2026-12-10',
      page: 1,
      pageSize: 50,
    })

    expect(result.reportType).toBe('CleanRooms')
  })

  it('downloads a housekeeping productivity PDF', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="Productivity.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportHousekeepingReport('productivity', 'pdf', {
      businessDate: '2026-12-10',
      page: 1,
      pageSize: 50,
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('Productivity.pdf')
  })
})
