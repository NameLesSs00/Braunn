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
  exportCashierReport,
  exportNightAuditReport,
  getCashierReport,
  getNightAuditReport,
} from './nightAuditApi'

describe('nightAuditReportApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('requests the Night Audit exceptions report with filters', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'NightAuditExceptions', totalCount: 0 },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getNightAuditReport('exceptions', {
      businessDate: '2026-12-10',
      page: 1,
      pageSize: 25,
    })

    expect(result).toEqual({ reportType: 'NightAuditExceptions', totalCount: 0 })
  })

  it('downloads the payment reconciliation report as PDF', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="PaymentReconciliation.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportNightAuditReport('paymentReconciliation', 'pdf', {
      businessDate: '2026-12-10',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('PaymentReconciliation.pdf')
  })

  it('requests the cashier by-employee report', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'CashierByEmployee', totalCount: 0, employeeCollections: [] },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getCashierReport('by-employee', {
      businessDate: '2026-12-21',
      page: 1,
      pageSize: 25,
    })

    expect(result).toEqual({
      reportType: 'CashierByEmployee',
      totalCount: 0,
      employeeCollections: [],
    })
  })

  it('downloads a cashier safe-drops report as Excel', async () => {
    const blob = new Blob(['xlsx'], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="SafeDrops.xlsx"',
          'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportCashierReport('safe-drops', 'excel', {
      businessDate: '2026-12-21',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('SafeDrops.xlsx')
  })
})
