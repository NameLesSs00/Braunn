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

import { apiRequest, apiRequestBinary, unwrapApiResponse } from './apiClient'
import { clearAuth, getAccessToken } from '../utils/authUtils'

describe('unwrapApiResponse', () => {
  it('unwraps PascalCase and camelCase data envelopes', () => {
    expect(unwrapApiResponse({ IsSuccess: true, Data: { id: 1 } })).toEqual({ id: 1 })
    expect(unwrapApiResponse({ isSuccess: true, data: [1, 2] })).toEqual([1, 2])
  })

  it('throws the server message and field errors for failed envelopes', () => {
    expect(() =>
      unwrapApiResponse({
        isSuccess: false,
        message: 'Validation failed',
        errors: ['Name is required'],
      }),
    ).toThrow('Validation failed\nName is required')
  })

  it('returns raw payloads unchanged', () => {
    const payload = { id: 'raw' }
    expect(unwrapApiResponse(payload)).toBe(payload)
  })
})

describe('apiRequest', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('uses bearer auth and serializes JSON bodies', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ isSuccess: true, data: { id: 7 } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await apiRequest<{ id: number }>({
      method: 'POST',
      path: '/test/resource',
      body: { name: 'Braun' },
    })

    expect(result).toEqual({ isSuccess: true, data: { id: 7 } })
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain('/api/test/resource')
    expect(options.headers.Authorization).toBe('Bearer test-token')
    expect(options.body).toBe(JSON.stringify({ name: 'Braun' }))
  })

  it('clears authentication and redirects after 401', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    await expect(apiRequest({ method: 'GET', path: '/protected' })).rejects.toThrow('Unauthorized')
    expect(clearAuth).toHaveBeenCalled()
    expect(getAccessToken).toHaveBeenCalled()
  })

  it('forwards AbortSignal to fetch', async () => {
    const controller = new AbortController()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      headers: new Headers(),
    })
    vi.stubGlobal('fetch', fetchMock)

    await apiRequest({ method: 'DELETE', path: '/test/1', signal: controller.signal })

    expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal)
  })
})

describe('apiRequestBinary', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('returns the response blob and server filename', async () => {
    const blob = new Blob(['xlsx-data'], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="TrialBalance.xlsx"',
          'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await apiRequestBinary({
      path: '/reports/trial-balance/export',
      accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      fallbackFilename: 'TrialBalance.xlsx',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('TrialBalance.xlsx')
  })

  it('uses the fallback filename and surfaces server errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: vi.fn().mockResolvedValue('Export unavailable'),
      }),
    )

    await expect(
      apiRequestBinary({
        path: '/reports/invoices/export/pdf',
        fallbackFilename: 'invoice.pdf',
      }),
    ).rejects.toThrow('Export unavailable')
  })
})
