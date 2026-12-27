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
  getCorporateInvoices,
  previewCorporateInvoice,
  voidCorporateInvoice,
} from './corporateBillingApi'

describe('corporateBillingApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('serializes list filters', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ isSuccess: true, data: [{ id: 'i1', status: 'Draft' }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getCorporateInvoices({
      accountId: 'a1',
      contractId: 'c1',
      status: 'Draft',
      currency: 'EUR',
      hasOutstanding: true,
    })

    expect(result).toEqual([{ id: 'i1', status: 'Draft' }])
  })

  it('uses the preview route and unwraps the preview', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ isSuccess: true, data: { corporateAccountId: 'a1', canIssue: false } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await previewCorporateInvoice({
      corporateAccountId: 'a1',
      billingPeriodStart: '2026-12-01',
      billingPeriodEnd: '2026-12-10',
    })

    expect(result).toEqual({ corporateAccountId: 'a1', canIssue: false })
  })

  it('posts a void reason to the invoice route', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ isSuccess: true, data: { id: 'i1', status: 'Voided' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await voidCorporateInvoice('i1', { reason: 'Duplicate invoice' })

    expect(fetchMock.mock.calls[0][0]).toContain('/api/corporate-billing/invoices/i1/void')
    expect(fetchMock.mock.calls[0][1].body).toBe(JSON.stringify({ reason: 'Duplicate invoice' }))
  })
})
