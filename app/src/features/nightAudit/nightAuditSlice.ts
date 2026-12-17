import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as nightAuditApi from '../../shared/apis/nightAuditApi'
import * as cashierApi from '../../shared/apis/CashierShift'
import { fetchBusinessDate, fetchCurrentShift } from '../shift/shiftSlice'
import type {
  AllotmentReleaseAudit,
  AllotmentReleaseResult,
  CashierDailyReportQuery,
  CashierDailyReportResponse,
  CompleteNightAuditRequest,
  DailyTrialBalanceReport,
  FrontOfficeStayItem,
  NightAuditSummary,
  NightAuditClosingReportQuery,
  NightAuditClosingReportResponse,
  NoShowAnalytics,
  NoShowCandidate,
  ProcessNoShowRequest,
  ProcessNoShowResponse,
  PropertyArAgingRollup,
  PropertyCashierAuditReport,
  StartNightAuditRequest,
} from '../../models/NightAudit'
import type {
  CashierShiftSummary,
  CloseShiftPayload,
  RecordCashierMovementPayload,
} from '../../models/CashierShift'
import type { BusinessDateHistoryItem } from '../../models/BusinessDate'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface NightAuditState {
  currentAudit: NightAuditSummary | null
  auditStatus: AsyncStatus
  actionStatus: AsyncStatus

  cashierAudit: PropertyCashierAuditReport | null
  cashierAuditStatus: AsyncStatus
  cashierDailyReport: CashierDailyReportResponse | null
  cashierDailyReportStatus: AsyncStatus
  cashierDailyReportError: string | null
  cashierDailyReportRequestId: string | null
  closingReport: NightAuditClosingReportResponse | null
  closingReportStatus: AsyncStatus
  closingReportError: string | null
  closingReportRequestId: string | null
  selectedShiftSummary: CashierShiftSummary | null
  shiftSummaryStatus: AsyncStatus

  dueOut: FrontOfficeStayItem[]
  arrivals: FrontOfficeStayItem[]
  inHouse: FrontOfficeStayItem[]
  unassignedArrivals: FrontOfficeStayItem[]
  exceptionsStatus: AsyncStatus

  noShowCandidates: NoShowCandidate[]
  noShowDryRunResult: ProcessNoShowResponse | null
  noShowAnalytics: NoShowAnalytics | null
  noShowsStatus: AsyncStatus

  allotmentAudits: AllotmentReleaseAudit[]
  lastAllotmentRelease: AllotmentReleaseResult | null
  allotmentsStatus: AsyncStatus

  trialBalance: DailyTrialBalanceReport | null
  arAging: PropertyArAgingRollup | null
  trialBalanceStatus: AsyncStatus

  auditHistory: NightAuditSummary[]
  businessDateHistory: BusinessDateHistoryItem[]
  historyStatus: AsyncStatus

  error: string | null
}

const initialState: NightAuditState = {
  currentAudit: null,
  auditStatus: 'idle',
  actionStatus: 'idle',

  cashierAudit: null,
  cashierAuditStatus: 'idle',
  cashierDailyReport: null,
  cashierDailyReportStatus: 'idle',
  cashierDailyReportError: null,
  cashierDailyReportRequestId: null,
  closingReport: null,
  closingReportStatus: 'idle',
  closingReportError: null,
  closingReportRequestId: null,
  selectedShiftSummary: null,
  shiftSummaryStatus: 'idle',

  dueOut: [],
  arrivals: [],
  inHouse: [],
  unassignedArrivals: [],
  exceptionsStatus: 'idle',

  noShowCandidates: [],
  noShowDryRunResult: null,
  noShowAnalytics: null,
  noShowsStatus: 'idle',

  allotmentAudits: [],
  lastAllotmentRelease: null,
  allotmentsStatus: 'idle',

  trialBalance: null,
  arAging: null,
  trialBalanceStatus: 'idle',

  auditHistory: [],
  businessDateHistory: [],
  historyStatus: 'idle',

  error: null,
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchCurrentNightAudit = createAsyncThunk(
  'nightAudit/fetchCurrent',
  async (_, thunkApi) => {
    try {
      return await nightAuditApi.getCurrentNightAudit(thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load current night audit')
    }
  }
)

export const fetchNightAuditHistoryThunk = createAsyncThunk(
  'nightAudit/fetchHistory',
  async (params: { fromDate?: string; toDate?: string } | undefined, thunkApi) => {
    try {
      const [auditHistory, businessDateHistory] = await Promise.all([
        nightAuditApi.getNightAuditHistory({ ...params, pageNumber: 1, pageSize: 20 }, thunkApi.signal),
        cashierApi.getBusinessDateHistory(params, thunkApi.signal),
      ])
      return { auditHistory, businessDateHistory }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load night audit history')
    }
  }
)

export const cancelNightAuditThunk = createAsyncThunk(
  'nightAudit/cancel',
  async ({ id, reason }: { id: string; reason: string }, thunkApi) => {
    try {
      return await nightAuditApi.cancelNightAudit(id, { reason }, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to cancel night audit')
    }
  }
)

export const startNightAuditThunk = createAsyncThunk(
  'nightAudit/start',
  async (payload: StartNightAuditRequest, thunkApi) => {
    try {
      const started = await nightAuditApi.startNightAudit(payload, thunkApi.signal)
      void thunkApi.dispatch(fetchBusinessDate())
      return started
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to start night audit')
    }
  }
)

export const validateNightAuditThunk = createAsyncThunk(
  'nightAudit/validate',
  async (id: string, thunkApi) => {
    try {
      return await nightAuditApi.validateNightAudit(id, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to validate night audit')
    }
  }
)

export const completeNightAuditThunk = createAsyncThunk(
  'nightAudit/complete',
  async ({ id, payload }: { id: string; payload: CompleteNightAuditRequest }, thunkApi) => {
    try {
      const result = await nightAuditApi.completeNightAudit(id, payload, thunkApi.signal)
      void thunkApi.dispatch(fetchBusinessDate())
      void thunkApi.dispatch(fetchCurrentShift())
      void thunkApi.dispatch(fetchCashierAuditReportThunk(result.currentBusinessDate))
      void thunkApi.dispatch(fetchTrialBalanceAndArThunk({ businessDate: result.businessDate }))
      return result
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to complete night audit')
    }
  }
)

export const fetchCashierAuditReportThunk = createAsyncThunk(
  'nightAudit/fetchCashierAudit',
  async (businessDate: string | undefined, thunkApi) => {
    try {
      return await nightAuditApi.getCashierAuditReport(businessDate, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load cashier audit report')
    }
  }
)

export const fetchCashierDailyReportThunk = createAsyncThunk(
  'nightAudit/fetchCashierDailyReport',
  async (params: CashierDailyReportQuery | undefined, thunkApi) => {
    try {
      return await nightAuditApi.getCashierDailyReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Cashier Daily report')
    }
  }
)

export const fetchNightAuditClosingReportThunk = createAsyncThunk(
  'nightAudit/fetchClosingReport',
  async (params: NightAuditClosingReportQuery | undefined, thunkApi) => {
    try {
      return await nightAuditApi.getNightAuditClosingReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Night Audit Closing report')
    }
  }
)

export const fetchShiftSummaryThunk = createAsyncThunk(
  'nightAudit/fetchShiftSummary',
  async (shiftId: string, thunkApi) => {
    try {
      return await cashierApi.getShiftSummary(shiftId, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load shift summary')
    }
  }
)

export const recordShiftMovementThunk = createAsyncThunk(
  'nightAudit/recordShiftMovement',
  async (
    { shiftId, payload }: { shiftId: string; payload: RecordCashierMovementPayload },
    thunkApi
  ) => {
    try {
      const movement = await cashierApi.recordShiftMovement(shiftId, payload, thunkApi.signal)
      const summary = await cashierApi.getShiftSummary(shiftId, thunkApi.signal)
      return { movement, summary }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to record cashier movement')
    }
  }
)

export const closeShiftInAuditThunk = createAsyncThunk(
  'nightAudit/closeShift',
  async (
    {
      shiftId,
      payload,
      businessDate,
    }: { shiftId: string; payload: CloseShiftPayload; businessDate?: string },
    thunkApi
  ) => {
    try {
      await cashierApi.closeShift(shiftId, payload, thunkApi.signal)
      void thunkApi.dispatch(fetchCurrentShift())
      const report = await nightAuditApi.getCashierAuditReport(businessDate, thunkApi.signal)
      return report
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to close cashier shift')
    }
  }
)

export const fetchPreAuditExceptionsThunk = createAsyncThunk(
  'nightAudit/fetchPreAuditExceptions',
  async (date: string | undefined, thunkApi) => {
    try {
      const [dueOut, arrivals, inHouse, unassignedArrivals] = await Promise.all([
        nightAuditApi.getPreAuditDueOut(date, thunkApi.signal),
        nightAuditApi.getPreAuditArrivals(date, thunkApi.signal),
        nightAuditApi.getPreAuditInHouse(date, thunkApi.signal),
        nightAuditApi.getPreAuditUnassignedArrivals(date, thunkApi.signal),
      ])
      return { dueOut, arrivals, inHouse, unassignedArrivals }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load pre-audit exceptions')
    }
  }
)

export const fetchNoShowsDataThunk = createAsyncThunk(
  'nightAudit/fetchNoShowsData',
  async (businessDate: string | undefined, thunkApi) => {
    try {
      const candidates = await nightAuditApi.getNoShowCandidates(businessDate, thunkApi.signal)
      let analytics: NoShowAnalytics | null = null
      if (businessDate) {
        const start = `${businessDate.slice(0, 7)}-01`
        const endDate = new Date(`${businessDate}T00:00:00Z`)
        endDate.setUTCDate(endDate.getUTCDate() + 1)
        const endExclusive = endDate.toISOString().slice(0, 10)
        analytics = await nightAuditApi
          .getNoShowAnalytics({ startDate: start, endDateExclusive: endExclusive }, thunkApi.signal)
          .catch(() => null)
      }
      return { candidates, analytics }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load no-show candidates')
    }
  }
)

export const processNoShowsThunk = createAsyncThunk(
  'nightAudit/processNoShows',
  async (payload: ProcessNoShowRequest, thunkApi) => {
    try {
      const response = await nightAuditApi.processNoShows(payload, thunkApi.signal)
      if (!payload.dryRun) {
        void thunkApi.dispatch(fetchNoShowsDataThunk(payload.businessDate ?? undefined))
        void thunkApi.dispatch(fetchCurrentNightAudit())
      }
      return response
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to process no-shows')
    }
  }
)

export const fetchAllotmentReleaseAuditsThunk = createAsyncThunk(
  'nightAudit/fetchAllotmentAudits',
  async (params: { contractId?: string; fromDate?: string; toDate?: string } | undefined, thunkApi) => {
    try {
      return await nightAuditApi.getCorporateAllotmentReleaseAudits(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load allotment release audits')
    }
  }
)

export const releaseCorporateAllotmentsThunk = createAsyncThunk(
  'nightAudit/releaseCorporateAllotments',
  async (businessDate: string | undefined, thunkApi) => {
    try {
      const result = await nightAuditApi.releaseCorporateAllotments(businessDate, thunkApi.signal)
      const audits = await nightAuditApi.getCorporateAllotmentReleaseAudits(undefined, thunkApi.signal)
      return { result, audits }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to release corporate allotments')
    }
  }
)

export const fetchTrialBalanceAndArThunk = createAsyncThunk(
  'nightAudit/fetchTrialBalanceAndAr',
  async (params: { businessDate?: string; currency?: string } | undefined, thunkApi) => {
    try {
      const [trialBalance, arAging] = await Promise.all([
        nightAuditApi.getDailyTrialBalance(params, thunkApi.signal),
        nightAuditApi
          .getArAgingRollup({ asOfDate: params?.businessDate, currency: params?.currency }, thunkApi.signal)
          .catch(() => null),
      ])
      return { trialBalance, arAging }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load daily trial balance')
    }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const nightAuditSlice = createSlice({
  name: 'nightAudit',
  initialState,
  reducers: {
    clearNightAuditError(state) {
      state.error = null
    },
    clearSelectedShiftSummary(state) {
      state.selectedShiftSummary = null
      state.shiftSummaryStatus = 'idle'
    },
    clearNoShowDryRun(state) {
      state.noShowDryRunResult = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchCurrentNightAudit
      .addCase(fetchCurrentNightAudit.pending, (state) => {
        state.auditStatus = 'loading'
        state.error = null
      })
      .addCase(fetchCurrentNightAudit.fulfilled, (state, action) => {
        state.auditStatus = 'succeeded'
        state.currentAudit = action.payload
      })
      .addCase(fetchCurrentNightAudit.rejected, (state, action) => {
        state.auditStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load current night audit'
      })

      // start / validate / complete
      .addCase(startNightAuditThunk.pending, (state) => {
        state.actionStatus = 'loading'
        state.error = null
      })
      .addCase(startNightAuditThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.currentAudit = action.payload
      })
      .addCase(startNightAuditThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to start night audit'
      })

      .addCase(validateNightAuditThunk.pending, (state) => {
        state.actionStatus = 'loading'
        state.error = null
      })
      .addCase(validateNightAuditThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.currentAudit = action.payload
      })
      .addCase(validateNightAuditThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to validate night audit'
      })

      .addCase(completeNightAuditThunk.pending, (state) => {
        state.actionStatus = 'loading'
        state.error = null
      })
      .addCase(completeNightAuditThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.currentAudit = action.payload
      })
      .addCase(completeNightAuditThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to complete night audit'
      })

      // Cashier audit
      .addCase(fetchCashierAuditReportThunk.pending, (state) => {
        state.cashierAuditStatus = 'loading'
        state.error = null
      })
      .addCase(fetchCashierAuditReportThunk.fulfilled, (state, action) => {
        state.cashierAuditStatus = 'succeeded'
        state.cashierAudit = action.payload
      })
      .addCase(fetchCashierAuditReportThunk.rejected, (state, action) => {
        state.cashierAuditStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load cashier audit'
      })

      .addCase(fetchCashierDailyReportThunk.pending, (state, action) => {
        state.cashierDailyReportStatus = 'loading'
        state.cashierDailyReportError = null
        state.cashierDailyReportRequestId = action.meta.requestId
        state.cashierDailyReport = null
      })
      .addCase(fetchCashierDailyReportThunk.fulfilled, (state, action) => {
        if (state.cashierDailyReportRequestId !== action.meta.requestId) return
        state.cashierDailyReportStatus = 'succeeded'
        state.cashierDailyReport = action.payload
        state.cashierDailyReportRequestId = null
      })
      .addCase(fetchCashierDailyReportThunk.rejected, (state, action) => {
        if (state.cashierDailyReportRequestId !== action.meta.requestId) return
        state.cashierDailyReportStatus = 'failed'
        state.cashierDailyReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Cashier Daily report'
        state.cashierDailyReportRequestId = null
      })

      .addCase(fetchNightAuditClosingReportThunk.pending, (state, action) => {
        state.closingReportStatus = 'loading'
        state.closingReportError = null
        state.closingReportRequestId = action.meta.requestId
        state.closingReport = null
      })
      .addCase(fetchNightAuditClosingReportThunk.fulfilled, (state, action) => {
        if (state.closingReportRequestId !== action.meta.requestId) return
        state.closingReportStatus = 'succeeded'
        state.closingReport = action.payload
        state.closingReportRequestId = null
      })
      .addCase(fetchNightAuditClosingReportThunk.rejected, (state, action) => {
        if (state.closingReportRequestId !== action.meta.requestId) return
        state.closingReportStatus = 'failed'
        state.closingReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Night Audit Closing report'
        state.closingReportRequestId = null
      })

      .addCase(fetchShiftSummaryThunk.pending, (state) => {
        state.shiftSummaryStatus = 'loading'
      })
      .addCase(fetchShiftSummaryThunk.fulfilled, (state, action) => {
        state.shiftSummaryStatus = 'succeeded'
        state.selectedShiftSummary = action.payload
      })
      .addCase(fetchShiftSummaryThunk.rejected, (state, action) => {
        state.shiftSummaryStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load shift summary'
      })

      .addCase(recordShiftMovementThunk.fulfilled, (state, action) => {
        state.selectedShiftSummary = action.payload.summary
      })

      .addCase(closeShiftInAuditThunk.pending, (state) => {
        state.actionStatus = 'loading'
      })
      .addCase(closeShiftInAuditThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.cashierAudit = action.payload
        state.selectedShiftSummary = null
      })
      .addCase(closeShiftInAuditThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to close shift'
      })

      // Pre-audit exceptions
      .addCase(fetchPreAuditExceptionsThunk.pending, (state) => {
        state.exceptionsStatus = 'loading'
      })
      .addCase(fetchPreAuditExceptionsThunk.fulfilled, (state, action) => {
        state.exceptionsStatus = 'succeeded'
        state.dueOut = action.payload.dueOut
        state.arrivals = action.payload.arrivals
        state.inHouse = action.payload.inHouse
        state.unassignedArrivals = action.payload.unassignedArrivals
      })
      .addCase(fetchPreAuditExceptionsThunk.rejected, (state, action) => {
        state.exceptionsStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load pre-audit exceptions'
      })

      // No-shows
      .addCase(fetchNoShowsDataThunk.pending, (state) => {
        state.noShowsStatus = 'loading'
      })
      .addCase(fetchNoShowsDataThunk.fulfilled, (state, action) => {
        state.noShowsStatus = 'succeeded'
        state.noShowCandidates = action.payload.candidates
        state.noShowAnalytics = action.payload.analytics
      })
      .addCase(fetchNoShowsDataThunk.rejected, (state, action) => {
        state.noShowsStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load no-show candidates'
      })

      .addCase(processNoShowsThunk.pending, (state) => {
        state.actionStatus = 'loading'
      })
      .addCase(processNoShowsThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.noShowDryRunResult = action.payload
      })
      .addCase(processNoShowsThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to process no-shows'
      })

      // Allotments
      .addCase(fetchAllotmentReleaseAuditsThunk.pending, (state) => {
        state.allotmentsStatus = 'loading'
      })
      .addCase(fetchAllotmentReleaseAuditsThunk.fulfilled, (state, action) => {
        state.allotmentsStatus = 'succeeded'
        state.allotmentAudits = action.payload
      })
      .addCase(fetchAllotmentReleaseAuditsThunk.rejected, (state, action) => {
        state.allotmentsStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load allotment audits'
      })

      .addCase(releaseCorporateAllotmentsThunk.pending, (state) => {
        state.actionStatus = 'loading'
      })
      .addCase(releaseCorporateAllotmentsThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.lastAllotmentRelease = action.payload.result
        state.allotmentAudits = action.payload.audits
      })
      .addCase(releaseCorporateAllotmentsThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to release corporate allotments'
      })

      // Trial Balance & AR Aging
      .addCase(fetchTrialBalanceAndArThunk.pending, (state) => {
        state.trialBalanceStatus = 'loading'
      })
      .addCase(fetchTrialBalanceAndArThunk.fulfilled, (state, action) => {
        state.trialBalanceStatus = 'succeeded'
        state.trialBalance = action.payload.trialBalance
        state.arAging = action.payload.arAging
      })
      .addCase(fetchTrialBalanceAndArThunk.rejected, (state, action) => {
        state.trialBalanceStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load trial balance'
      })

      // History & Cancel
      .addCase(fetchNightAuditHistoryThunk.pending, (state) => {
        state.historyStatus = 'loading'
      })
      .addCase(fetchNightAuditHistoryThunk.fulfilled, (state, action) => {
        state.historyStatus = 'succeeded'
        state.auditHistory = action.payload.auditHistory
        state.businessDateHistory = action.payload.businessDateHistory
      })
      .addCase(fetchNightAuditHistoryThunk.rejected, (state, action) => {
        state.historyStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load night audit history'
      })
      .addCase(cancelNightAuditThunk.pending, (state) => {
        state.actionStatus = 'loading'
        state.error = null
      })
      .addCase(cancelNightAuditThunk.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.currentAudit = action.payload
      })
      .addCase(cancelNightAuditThunk.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.error = (action.payload as string) ?? 'Failed to cancel night audit'
      })
  },
})

export const { clearNightAuditError, clearSelectedShiftSummary, clearNoShowDryRun } =
  nightAuditSlice.actions
export const nightAuditReducer = nightAuditSlice.reducer
export default nightAuditSlice.reducer
