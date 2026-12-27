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

import { downloadFolioStatementPdf, getFolioStatement, getInvoices } from './invoicesApi'

describe('invoicesApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('serializes invoice list filters and unwraps the response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ isSuccess: true, data: [{ id: '1', invoiceNumber: 'INV-1' }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getInvoices({
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
      status: 'Issued',
      reservationNumber: 'RES-1',
      page: 2,
      pageSize: 10,
    })

    expect(result).toEqual([{ id: '1', invoiceNumber: 'INV-1' }])
  })

  it('requests a reservation folio statement with an optional window', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ isSuccess: true, data: { reservationId: 'r1', closingBalance: 25 } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getFolioStatement('r1', 'w1')
    expect(result).toEqual({ reservationId: 'r1', closingBalance: 25 })
  })

  it('downloads a folio statement PDF with a filename', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="folio.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await downloadFolioStatementPdf('r1', 'w1')
    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('folio.pdf')
  })
})
