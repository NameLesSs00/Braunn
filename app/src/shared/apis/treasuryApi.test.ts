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

import { exportTreasuryReport } from './treasuryApi'

describe('treasuryApi exports', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('downloads a Treasury PDF export', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="TreasuryBalances.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportTreasuryReport('balances', 'pdf', {
      businessDate: '2026-12-21',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('TreasuryBalances.pdf')
  })
})
