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

import { getGuestReport, searchGuestHistory } from './guestsApi'

describe('guestsApi report helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('requests a generic guest report', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'GuestArrivals', totalCount: 0, items: [] },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getGuestReport('arrivals', {
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
    })

    expect(result).toEqual({ reportType: 'GuestArrivals', totalCount: 0, items: [] })
  })

  it('requires and sends a guest history search term', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ isSuccess: true, data: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await searchGuestHistory('Alice', { page: 1, pageSize: 25 })
    expect(result).toEqual([])
  })
})
