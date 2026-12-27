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
  exportRestaurantReport,
  getRestaurantCouponSalesSummary,
  getRestaurantReport,
} from './restaurantReportsApi'

describe('restaurantReportsApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('requests the restaurant daily sales report', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          isSuccess: true,
          data: { reportType: 'RestaurantDailySales', totalSalesAmount: 125 },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getRestaurantReport('daily-sales', {
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
      page: 1,
      pageSize: 25,
    })

    expect(result).toEqual({ reportType: 'RestaurantDailySales', totalSalesAmount: 125 })
  })

  it('requests coupon sales summary with required dates', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          totalCouponsSold: 0,
          totalGuests: 0,
          totalQuantity: 0,
          totalRevenue: 0,
          byMeal: [],
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const result = await getRestaurantCouponSalesSummary({
      fromDate: '2026-12-01',
      toDate: '2026-12-21',
    })

    expect(result).toEqual({
      totalCouponsSold: 0,
      totalGuests: 0,
      totalQuantity: 0,
      totalRevenue: 0,
      byMeal: [],
    })
  })

  it('downloads a Restaurant report as PDF', async () => {
    const blob = new Blob(['pdf'], { type: 'application/pdf' })
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({
          'content-disposition': 'attachment; filename="RestaurantSales.pdf"',
          'content-type': 'application/pdf',
        }),
        blob: vi.fn().mockResolvedValue(blob),
      }),
    )

    const result = await exportRestaurantReport('daily-sales', 'pdf', {
      businessDate: '2026-12-21',
    })

    expect(result.blob).toBe(blob)
    expect(result.filename).toBe('RestaurantSales.pdf')
  })
})
