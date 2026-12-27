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
  exportHotelDailySummaryExcel,
  exportHotelDailySummaryPdf,
  exportManagementReport,
  exportRevenueReport,
  exportReservationReport,
  getHotelDailySummaryReport,
  getManagementReport,
  getOccupancyReport,
  getPackageReport,
  getRevenueReport,
  getReservationReport,
} from './Reports'

describe('Reports hotel daily summary', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('requests the guide-specific hotel daily summary route', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'HotelDailySummary', totalAmount: 1250 },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getHotelDailySummaryReport({
      fromDate: '2026-12-01',
      toDate: '2026-12-10',
      page: 1,
      pageSize: 10,
    })

    expect(result).toEqual({ reportType: 'HotelDailySummary', totalAmount: 1250 })
  })

  it('requests a generic Management report route', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'ComplimentaryRooms', rows: [] },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getManagementReport('complimentary-rooms', {
      fromDate: '2026-12-01',
      toDate: '2026-12-10',
      page: 1,
      pageSize: 10,
    })

    expect(result).toEqual({ reportType: 'ComplimentaryRooms', rows: [] })
  })

  it('downloads Hotel Daily Summary Excel and PDF exports', async () => {
    const excelBlob = new Blob(['xlsx'])
    const pdfBlob = new Blob(['pdf'])
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="HotelDailySummary.xlsx"',
          'content-type': 'application/octet-stream',
        }),
        blob: vi.fn().mockResolvedValue(excelBlob),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="HotelDailySummary.pdf"',
          'content-type': 'application/octet-stream',
        }),
        blob: vi.fn().mockResolvedValue(pdfBlob),
      })
    vi.stubGlobal('fetch', fetchMock)

    const params = { fromDate: '2026-12-01', toDate: '2026-12-10' }
    const excel = await exportHotelDailySummaryExcel(params)
    const pdf = await exportHotelDailySummaryPdf(params)

    expect(excel.blob).toBe(excelBlob)
    expect(excel.filename).toBe('HotelDailySummary.xlsx')
    expect(pdf.blob).toBe(pdfBlob)
    expect(pdf.filename).toBe('HotelDailySummary.pdf')
    const requestUrls = fetchMock.mock.calls.map(([url]) => String(url))
    expect(requestUrls[0]).toContain('/reports/management/hotel-daily-summary/export/excel?FromDate=')
    expect(requestUrls[1]).toContain('/reports/management/hotel-daily-summary/export/pdf?FromDate=')
  })

  it('downloads a Management report PDF', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="Management.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportManagementReport('revenue-leakage', 'pdf', {
      fromDate: '2026-12-01',
      toDate: '2026-12-10',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('Management.pdf')
  })

  it('requests a generic Revenue report route', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'MonthlyRevenue', totalCount: 1 },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getRevenueReport('monthly', {
      fromDate: '2026-12-01',
      toDate: '2026-12-31',
      page: 1,
      pageSize: 50,
    })

    expect(result).toEqual({ reportType: 'MonthlyRevenue', totalCount: 1 })
  })

  it('downloads a Revenue report Excel export', async () => {
    const blob = new Blob(['xlsx'], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="MonthlyRevenue.xlsx"',
          'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportRevenueReport('monthly', 'excel', {
      fromDate: '2026-12-01',
      toDate: '2026-12-31',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('MonthlyRevenue.xlsx')
  })

  it('requests a generic Reservation report route', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'Arrivals', totalCount: 1, items: [] },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getReservationReport('arrivals', {
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
      page: 1,
      pageSize: 25,
    })

    expect(result).toEqual({ reportType: 'Arrivals', totalCount: 1, items: [] })
  })

  it('downloads a Reservation report PDF export', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="ReservationsArrivals.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportReservationReport('arrivals', 'pdf', {
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('ReservationsArrivals.pdf')
  })

  it('requests an Occupancy ALOS report', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'AverageLengthOfStay', totalCount: 0 },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getOccupancyReport('alos', {
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
      page: 1,
      pageSize: 50,
    })

    expect(result).toEqual({ reportType: 'AverageLengthOfStay', totalCount: 0 })
  })

  it('requests a Package utilization report', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          from: '2026-12-01',
          to: '2026-12-21',
          totalReservations: 0,
          packageUsage: [],
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getPackageReport('utilization', {
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
    })

    expect(result).toEqual({
      from: '2026-12-01',
      to: '2026-12-21',
      totalReservations: 0,
      packageUsage: [],
    })
  })
})
