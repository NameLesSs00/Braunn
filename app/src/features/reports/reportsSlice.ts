import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type {
  DailyCheckinsData,
  FinancialSummaryData,
  KpiDashboardData,
  RevenueAnalyticsData,
  OccupancyForecastData,
  PaceReportData,
  ChannelPerformanceData,
  CancellationReportData,
  ProductionReportData,
  ProductionReportParams,
  ManagementDashboardData,
  LosReportData,
  ManagementReportParams,
  ReservationsPeriodParams,
  ReservationsPeriodReport,
  DailyOccupancyReport,
  DailyOccupancyReportParams,
  DailyRevenueReport,
  DailyRevenueReportParams,
  DepartmentPerformanceReport,
  DepartmentPerformanceReportParams,
  ReservationsWithoutDepositReport,
  ReservationsWithoutDepositReportParams,
} from '../../models/Report'
import * as api from '../../shared/apis/Reports'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

type BaseReportParams = {
  startDate: string
  endDate: string
  roomTypeId?: string
  reservationSource?: string
}

type ReportsState = {
  dailyCheckins: {
    data?: DailyCheckinsData
    status: AsyncStatus
    error?: string
  }
  financialSummary: {
    data?: FinancialSummaryData
    status: AsyncStatus
    error?: string
  }
  kpiDashboard: {
    data?: KpiDashboardData
    status: AsyncStatus
    error?: string
  }
  revenueAnalytics: {
    data?: RevenueAnalyticsData
    status: AsyncStatus
    error?: string
  }
  occupancyForecast: {
    data?: OccupancyForecastData
    status: AsyncStatus
    error?: string
  }
  paceReport: {
    data?: PaceReportData
    status: AsyncStatus
    error?: string
  }
  channelPerformance: {
    data?: ChannelPerformanceData
    status: AsyncStatus
    error?: string
  }
  cancellationReport: {
    data?: CancellationReportData
    status: AsyncStatus
    error?: string
  }
  productionReport: {
    data?: ProductionReportData
    status: AsyncStatus
    error?: string
  }
  managementDashboard: {
    data?: ManagementDashboardData
    status: AsyncStatus
    error?: string
  }
  managementLos: {
    data?: LosReportData
    status: AsyncStatus
    error?: string
  }
  reservationsPeriod: {
    data?: ReservationsPeriodReport
    status: AsyncStatus
    error?: string
  }
  dailyOccupancy: {
    data?: DailyOccupancyReport
    status: AsyncStatus
    error?: string
    requestId?: string
  }
  dailyRevenue: {
    data?: DailyRevenueReport
    status: AsyncStatus
    error?: string
    requestId?: string
  }
  departmentPerformance: {
    data?: DepartmentPerformanceReport
    status: AsyncStatus
    error?: string
    requestId?: string
  }
  reservationsWithoutDeposit: {
    data?: ReservationsWithoutDepositReport
    status: AsyncStatus
    error?: string
    requestId?: string
  }
}

const initialState: ReportsState = {
  dailyCheckins: { data: undefined, status: 'idle', error: undefined },
  financialSummary: { data: undefined, status: 'idle', error: undefined },
  kpiDashboard: { data: undefined, status: 'idle', error: undefined },
  revenueAnalytics: { data: undefined, status: 'idle', error: undefined },
  occupancyForecast: { data: undefined, status: 'idle', error: undefined },
  paceReport: { data: undefined, status: 'idle', error: undefined },
  channelPerformance: { data: undefined, status: 'idle', error: undefined },
  cancellationReport: { data: undefined, status: 'idle', error: undefined },
  productionReport: { data: undefined, status: 'idle', error: undefined },
  managementDashboard: { data: undefined, status: 'idle', error: undefined },
  managementLos: { data: undefined, status: 'idle', error: undefined },
  reservationsPeriod: { data: undefined, status: 'idle', error: undefined },
  dailyOccupancy: { data: undefined, status: 'idle', error: undefined },
  dailyRevenue: { data: undefined, status: 'idle', error: undefined },
  departmentPerformance: { data: undefined, status: 'idle', error: undefined },
  reservationsWithoutDeposit: { data: undefined, status: 'idle', error: undefined },
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchDailyCheckinsReport = createAsyncThunk(
  'reports/fetchDailyCheckins',
  async (date: string, thunkApi) => {
    try {
      return await api.getDailyCheckinsReport(date, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load daily check-ins report')
    }
  }
)

export const fetchFinancialSummaryReport = createAsyncThunk(
  'reports/fetchFinancialSummary',
  async ({ startDate, endDate }: { startDate: string; endDate: string }, thunkApi) => {
    try {
      return await api.getFinancialSummaryReport(startDate, endDate, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load financial summary report')
    }
  }
)

export const fetchKpiDashboard = createAsyncThunk(
  'reports/fetchKpiDashboard',
  async (params: BaseReportParams, thunkApi) => {
    try {
      return await api.getKpiDashboard(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load KPI dashboard')
    }
  }
)

export const fetchRevenueAnalytics = createAsyncThunk(
  'reports/fetchRevenueAnalytics',
  async (params: BaseReportParams, thunkApi) => {
    try {
      return await api.getRevenueAnalytics(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load revenue analytics')
    }
  }
)

export const fetchOccupancyForecast = createAsyncThunk(
  'reports/fetchOccupancyForecast',
  async (params: BaseReportParams & { trendDays: number }, thunkApi) => {
    try {
      return await api.getOccupancyForecast(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load occupancy forecast')
    }
  }
)

export const fetchPaceReport = createAsyncThunk(
  'reports/fetchPaceReport',
  async (params: BaseReportParams & { trendDays: number }, thunkApi) => {
    try {
      return await api.getPaceReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load pace report')
    }
  }
)

export const fetchChannelPerformance = createAsyncThunk(
  'reports/fetchChannelPerformance',
  async (params: BaseReportParams, thunkApi) => {
    try {
      return await api.getChannelPerformance(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load channel performance')
    }
  }
)

export const fetchCancellationReport = createAsyncThunk(
  'reports/fetchCancellationReport',
  async (params: BaseReportParams & { trendDays: number }, thunkApi) => {
    try {
      return await api.getCancellationReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load cancellation report')
    }
  }
)

export const fetchProductionReport = createAsyncThunk(
  'reports/fetchProductionReport',
  async (params: ProductionReportParams | undefined, thunkApi) => {
    try {
      return await api.getProductionReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load production report')
    }
  }
)

export const fetchManagementDashboard = createAsyncThunk(
  'reports/fetchManagementDashboard',
  async (params: ManagementReportParams, thunkApi) => {
    try {
      return await api.getManagementDashboard(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load management dashboard trends')
    }
  }
)

export const fetchManagementLos = createAsyncThunk(
  'reports/fetchManagementLos',
  async (params: ManagementReportParams, thunkApi) => {
    try {
      return await api.getManagementLos(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load length of stay trend')
    }
  }
)

export const fetchReservationsPeriodReport = createAsyncThunk(
  'reports/fetchReservationsPeriodReport',
  async (params: ReservationsPeriodParams, thunkApi) => {
    try {
      return await api.getReservationsPeriodReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Failed to load reservations period report'
      )
    }
  }
)

export const fetchDailyOccupancyReport = createAsyncThunk(
  'reports/fetchDailyOccupancyReport',
  async (params: DailyOccupancyReportParams, thunkApi) => {
    try {
      return await api.getDailyOccupancyReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Failed to load daily occupancy report'
      )
    }
  }
)

export const fetchDailyRevenueReport = createAsyncThunk(
  'reports/fetchDailyRevenueReport',
  async (params: DailyRevenueReportParams, thunkApi) => {
    try {
      return await api.getDailyRevenueReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Failed to load daily revenue report'
      )
    }
  }
)

export const fetchDepartmentPerformanceReport = createAsyncThunk(
  'reports/fetchDepartmentPerformanceReport',
  async (params: DepartmentPerformanceReportParams, thunkApi) => {
    try {
      return await api.getDepartmentPerformanceReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Failed to load department performance report'
      )
    }
  }
)

export const fetchReservationsWithoutDepositReport = createAsyncThunk(
  'reports/fetchReservationsWithoutDepositReport',
  async (params: ReservationsWithoutDepositReportParams, thunkApi) => {
    try {
      return await api.getReservationsWithoutDepositReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(
        e instanceof Error ? e.message : 'Failed to load reservations without deposit report'
      )
    }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearReportsError(state) {
      state.dailyCheckins.error = undefined
      state.financialSummary.error = undefined
      state.kpiDashboard.error = undefined
      state.revenueAnalytics.error = undefined
      state.occupancyForecast.error = undefined
      state.paceReport.error = undefined
      state.channelPerformance.error = undefined
      state.cancellationReport.error = undefined
      state.productionReport.error = undefined
      state.managementDashboard.error = undefined
      state.managementLos.error = undefined
      state.reservationsPeriod.error = undefined
      state.dailyOccupancy.error = undefined
      state.dailyRevenue.error = undefined
      state.departmentPerformance.error = undefined
      state.reservationsWithoutDeposit.error = undefined
    },
  },
  extraReducers: (builder) => {
    builder
      // Daily Checkins
      .addCase(fetchDailyCheckinsReport.pending, (state) => {
        state.dailyCheckins.status = 'loading'
        state.dailyCheckins.error = undefined
      })
      .addCase(fetchDailyCheckinsReport.fulfilled, (state, action) => {
        state.dailyCheckins.status = 'succeeded'
        state.dailyCheckins.data = action.payload
      })
      .addCase(fetchDailyCheckinsReport.rejected, (state, action) => {
        state.dailyCheckins.status = 'failed'
        state.dailyCheckins.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Financial Summary
      .addCase(fetchFinancialSummaryReport.pending, (state) => {
        state.financialSummary.status = 'loading'
        state.financialSummary.error = undefined
      })
      .addCase(fetchFinancialSummaryReport.fulfilled, (state, action) => {
        state.financialSummary.status = 'succeeded'
        state.financialSummary.data = action.payload
      })
      .addCase(fetchFinancialSummaryReport.rejected, (state, action) => {
        state.financialSummary.status = 'failed'
        state.financialSummary.error = (action.payload as string | undefined) ?? action.error.message
      })

      // KPI Dashboard
      .addCase(fetchKpiDashboard.pending, (state) => {
        state.kpiDashboard.status = 'loading'
        state.kpiDashboard.error = undefined
      })
      .addCase(fetchKpiDashboard.fulfilled, (state, action) => {
        state.kpiDashboard.status = 'succeeded'
        state.kpiDashboard.data = action.payload
      })
      .addCase(fetchKpiDashboard.rejected, (state, action) => {
        state.kpiDashboard.status = 'failed'
        state.kpiDashboard.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Revenue Analytics
      .addCase(fetchRevenueAnalytics.pending, (state) => {
        state.revenueAnalytics.status = 'loading'
        state.revenueAnalytics.error = undefined
      })
      .addCase(fetchRevenueAnalytics.fulfilled, (state, action) => {
        state.revenueAnalytics.status = 'succeeded'
        state.revenueAnalytics.data = action.payload
      })
      .addCase(fetchRevenueAnalytics.rejected, (state, action) => {
        state.revenueAnalytics.status = 'failed'
        state.revenueAnalytics.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Occupancy Forecast
      .addCase(fetchOccupancyForecast.pending, (state) => {
        state.occupancyForecast.status = 'loading'
        state.occupancyForecast.error = undefined
      })
      .addCase(fetchOccupancyForecast.fulfilled, (state, action) => {
        state.occupancyForecast.status = 'succeeded'
        state.occupancyForecast.data = action.payload
      })
      .addCase(fetchOccupancyForecast.rejected, (state, action) => {
        state.occupancyForecast.status = 'failed'
        state.occupancyForecast.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Pace Report
      .addCase(fetchPaceReport.pending, (state) => {
        state.paceReport.status = 'loading'
        state.paceReport.error = undefined
      })
      .addCase(fetchPaceReport.fulfilled, (state, action) => {
        state.paceReport.status = 'succeeded'
        state.paceReport.data = action.payload
      })
      .addCase(fetchPaceReport.rejected, (state, action) => {
        state.paceReport.status = 'failed'
        state.paceReport.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Channel Performance
      .addCase(fetchChannelPerformance.pending, (state) => {
        state.channelPerformance.status = 'loading'
        state.channelPerformance.error = undefined
      })
      .addCase(fetchChannelPerformance.fulfilled, (state, action) => {
        state.channelPerformance.status = 'succeeded'
        state.channelPerformance.data = action.payload
      })
      .addCase(fetchChannelPerformance.rejected, (state, action) => {
        state.channelPerformance.status = 'failed'
        state.channelPerformance.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Cancellation & No Show Report
      .addCase(fetchCancellationReport.pending, (state) => {
        state.cancellationReport.status = 'loading'
        state.cancellationReport.error = undefined
      })
      .addCase(fetchCancellationReport.fulfilled, (state, action) => {
        state.cancellationReport.status = 'succeeded'
        state.cancellationReport.data = action.payload
      })
      .addCase(fetchCancellationReport.rejected, (state, action) => {
        state.cancellationReport.status = 'failed'
        state.cancellationReport.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Production Report
      .addCase(fetchProductionReport.pending, (state) => {
        state.productionReport.status = 'loading'
        state.productionReport.error = undefined
      })
      .addCase(fetchProductionReport.fulfilled, (state, action) => {
        state.productionReport.status = 'succeeded'
        state.productionReport.data = action.payload
      })
      .addCase(fetchProductionReport.rejected, (state, action) => {
        state.productionReport.status = 'failed'
        state.productionReport.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Management Dashboard (daily occupancy / ADR / revenue)
      .addCase(fetchManagementDashboard.pending, (state) => {
        state.managementDashboard.status = 'loading'
        state.managementDashboard.error = undefined
      })
      .addCase(fetchManagementDashboard.fulfilled, (state, action) => {
        state.managementDashboard.status = 'succeeded'
        state.managementDashboard.data = action.payload
      })
      .addCase(fetchManagementDashboard.rejected, (state, action) => {
        state.managementDashboard.status = 'failed'
        state.managementDashboard.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Management LOS
      .addCase(fetchManagementLos.pending, (state) => {
        state.managementLos.status = 'loading'
        state.managementLos.error = undefined
      })
      .addCase(fetchManagementLos.fulfilled, (state, action) => {
        state.managementLos.status = 'succeeded'
        state.managementLos.data = action.payload
      })
      .addCase(fetchManagementLos.rejected, (state, action) => {
        state.managementLos.status = 'failed'
        state.managementLos.error = (action.payload as string | undefined) ?? action.error.message
      })

      // Reservations Period Report
      .addCase(fetchReservationsPeriodReport.pending, (state) => {
        state.reservationsPeriod.status = 'loading'
        state.reservationsPeriod.error = undefined
      })
      .addCase(fetchReservationsPeriodReport.fulfilled, (state, action) => {
        state.reservationsPeriod.status = 'succeeded'
        state.reservationsPeriod.data = action.payload
      })
      .addCase(fetchReservationsPeriodReport.rejected, (state, action) => {
        state.reservationsPeriod.status = 'failed'
        state.reservationsPeriod.error =
          (action.payload as string | undefined) ?? action.error.message
      })

      // Daily Occupancy Report
      .addCase(fetchDailyOccupancyReport.pending, (state, action) => {
        state.dailyOccupancy.status = 'loading'
        state.dailyOccupancy.error = undefined
        state.dailyOccupancy.requestId = action.meta.requestId
      })
      .addCase(fetchDailyOccupancyReport.fulfilled, (state, action) => {
        if (state.dailyOccupancy.requestId !== action.meta.requestId) return
        state.dailyOccupancy.status = 'succeeded'
        state.dailyOccupancy.data = action.payload
        state.dailyOccupancy.requestId = undefined
      })
      .addCase(fetchDailyOccupancyReport.rejected, (state, action) => {
        if (state.dailyOccupancy.requestId !== action.meta.requestId) return
        state.dailyOccupancy.status = 'failed'
        state.dailyOccupancy.error =
          (action.payload as string | undefined) ?? action.error.message
        state.dailyOccupancy.requestId = undefined
      })

      // Daily Revenue Report
      .addCase(fetchDailyRevenueReport.pending, (state, action) => {
        state.dailyRevenue.status = 'loading'
        state.dailyRevenue.error = undefined
        state.dailyRevenue.requestId = action.meta.requestId
      })
      .addCase(fetchDailyRevenueReport.fulfilled, (state, action) => {
        if (state.dailyRevenue.requestId !== action.meta.requestId) return
        state.dailyRevenue.status = 'succeeded'
        state.dailyRevenue.data = action.payload
        state.dailyRevenue.requestId = undefined
      })
      .addCase(fetchDailyRevenueReport.rejected, (state, action) => {
        if (state.dailyRevenue.requestId !== action.meta.requestId) return
        state.dailyRevenue.status = 'failed'
        state.dailyRevenue.error =
          (action.payload as string | undefined) ?? action.error.message
        state.dailyRevenue.requestId = undefined
      })

      // Department Performance Report
      .addCase(fetchDepartmentPerformanceReport.pending, (state, action) => {
        state.departmentPerformance.status = 'loading'
        state.departmentPerformance.error = undefined
        state.departmentPerformance.requestId = action.meta.requestId
      })
      .addCase(fetchDepartmentPerformanceReport.fulfilled, (state, action) => {
        if (state.departmentPerformance.requestId !== action.meta.requestId) return
        state.departmentPerformance.status = 'succeeded'
        state.departmentPerformance.data = action.payload
        state.departmentPerformance.requestId = undefined
      })
      .addCase(fetchDepartmentPerformanceReport.rejected, (state, action) => {
        if (state.departmentPerformance.requestId !== action.meta.requestId) return
        state.departmentPerformance.status = 'failed'
        state.departmentPerformance.error =
          (action.payload as string | undefined) ?? action.error.message
        state.departmentPerformance.requestId = undefined
      })

      // Reservations Without Deposit Report
      .addCase(fetchReservationsWithoutDepositReport.pending, (state, action) => {
        state.reservationsWithoutDeposit.status = 'loading'
        state.reservationsWithoutDeposit.error = undefined
        state.reservationsWithoutDeposit.requestId = action.meta.requestId
      })
      .addCase(fetchReservationsWithoutDepositReport.fulfilled, (state, action) => {
        if (state.reservationsWithoutDeposit.requestId !== action.meta.requestId) return
        state.reservationsWithoutDeposit.status = 'succeeded'
        state.reservationsWithoutDeposit.data = action.payload
        state.reservationsWithoutDeposit.requestId = undefined
      })
      .addCase(fetchReservationsWithoutDepositReport.rejected, (state, action) => {
        if (state.reservationsWithoutDeposit.requestId !== action.meta.requestId) return
        state.reservationsWithoutDeposit.status = 'failed'
        state.reservationsWithoutDeposit.error =
          (action.payload as string | undefined) ?? action.error.message
        state.reservationsWithoutDeposit.requestId = undefined
      })
  },
})

export const { clearReportsError } = reportsSlice.actions
export const reportsReducer = reportsSlice.reducer
