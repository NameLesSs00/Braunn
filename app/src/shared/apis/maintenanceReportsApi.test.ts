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

import { exportMaintenanceReport, getMaintenanceReport } from './maintenanceReportsApi'

describe('maintenanceReportsApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('requests the maintenance dashboard report', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          totalRequests: 12,
          pendingRequests: 3,
          completedRequests: 7,
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getMaintenanceReport('dashboard')
    expect(result).toEqual({
      totalRequests: 12,
      pendingRequests: 3,
      completedRequests: 7,
    })
  })

  it('downloads a maintenance inventory PDF', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="MaintenanceInventory.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportMaintenanceReport('inventory', 'pdf', {
      businessDate: '2026-12-21',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('MaintenanceInventory.pdf')
  })
})
