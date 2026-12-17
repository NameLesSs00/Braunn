import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as treasuryApi from '../../shared/apis/treasuryApi'
import type {
  CashDrawerDto,
  CreateCashDrawerRequest,
  CreateTreasuryAccountRequest,
  TreasuryBalancesReport,
  TreasuryBalancesReportQuery,
  TreasuryDailySummaryReport,
  TreasuryDailySummaryReportQuery,
  TreasuryDepositsWithdrawalsReport,
  TreasuryDepositsWithdrawalsReportQuery,
  TreasurySafeTransfersReport,
  TreasurySafeTransfersReportQuery,
  TreasuryStatementReport,
  TreasuryStatementReportQuery,
  ReconcileTreasuryAccountRequest,
  RejectSafeDropRequest,
  ReverseTreasuryTransactionRequest,
  TreasuryAccountDto,
  TreasuryBankDepositRequest,
  TreasuryDailySnapshotDto,
  TreasuryTransactionDto,
  TreasuryTransactionsQueryParams,
  TreasuryTransactionsReport,
  TreasuryTransactionsReportQuery,
  TreasuryTransferRequest,
  TreasuryWithdrawalRequest,
  VerifySafeDropRequest,
} from '../../models/Treasury'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface TreasuryState {
  accounts: TreasuryAccountDto[]
  transactions: TreasuryTransactionDto[]
  snapshots: TreasuryDailySnapshotDto[]
  drawers: CashDrawerDto[]
  status: AsyncStatus
  actionStatus: AsyncStatus
  error: string | null
  balancesReport: TreasuryBalancesReport | null
  balancesReportStatus: AsyncStatus
  balancesReportError: string | null
  balancesReportRequestId: string | null
  dailySummaryReport: TreasuryDailySummaryReport | null
  dailySummaryReportStatus: AsyncStatus
  dailySummaryReportError: string | null
  dailySummaryReportRequestId: string | null
  depositsWithdrawalsReport: TreasuryDepositsWithdrawalsReport | null
  depositsWithdrawalsReportStatus: AsyncStatus
  depositsWithdrawalsReportError: string | null
  depositsWithdrawalsReportRequestId: string | null
  safeTransfersReport: TreasurySafeTransfersReport | null
  safeTransfersReportStatus: AsyncStatus
  safeTransfersReportError: string | null
  safeTransfersReportRequestId: string | null
  statementReport: TreasuryStatementReport | null
  statementReportStatus: AsyncStatus
  statementReportError: string | null
  statementReportRequestId: string | null
  transactionsReport: TreasuryTransactionsReport | null
  transactionsReportStatus: AsyncStatus
  transactionsReportError: string | null
  transactionsReportRequestId: string | null
}

const initialState: TreasuryState = {
  accounts: [],
  transactions: [],
  snapshots: [],
  drawers: [],
  status: 'idle',
  actionStatus: 'idle',
  error: null,
  balancesReport: null,
  balancesReportStatus: 'idle',
  balancesReportError: null,
  balancesReportRequestId: null,
  dailySummaryReport: null,
  dailySummaryReportStatus: 'idle',
  dailySummaryReportError: null,
  dailySummaryReportRequestId: null,
  depositsWithdrawalsReport: null,
  depositsWithdrawalsReportStatus: 'idle',
  depositsWithdrawalsReportError: null,
  depositsWithdrawalsReportRequestId: null,
  safeTransfersReport: null,
  safeTransfersReportStatus: 'idle',
  safeTransfersReportError: null,
  safeTransfersReportRequestId: null,
  statementReport: null,
  statementReportStatus: 'idle',
  statementReportError: null,
  statementReportRequestId: null,
  transactionsReport: null,
  transactionsReportStatus: 'idle',
  transactionsReportError: null,
  transactionsReportRequestId: null,
}

export const fetchTreasuryOverviewThunk = createAsyncThunk(
  'treasury/fetchOverview',
  async (params: TreasuryTransactionsQueryParams | undefined, thunkApi) => {
    try {
      const [accounts, transactions, drawers] = await Promise.all([
        treasuryApi.getTreasuryAccounts(thunkApi.signal),
        treasuryApi.getTreasuryTransactions({ pageNumber: 1, pageSize: 50, ...params }, thunkApi.signal),
        treasuryApi.getCashDrawers(thunkApi.signal),
      ])
      return { accounts, transactions, drawers }
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load treasury data')
    }
  }
)

export const fetchTreasurySnapshotsThunk = createAsyncThunk(
  'treasury/fetchSnapshots',
  async (businessDate: string, thunkApi) => {
    try {
      return await treasuryApi.getTreasuryDailySnapshots(businessDate, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load daily snapshots')
    }
  }
)

export const fetchTreasuryBalancesReportThunk = createAsyncThunk(
  'treasury/fetchBalancesReport',
  async (params: TreasuryBalancesReportQuery | undefined, thunkApi) => {
    try {
      return await treasuryApi.getTreasuryBalancesReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Treasury Balances report')
    }
  }
)

export const fetchTreasuryDailySummaryReportThunk = createAsyncThunk(
  'treasury/fetchDailySummaryReport',
  async (params: TreasuryDailySummaryReportQuery | undefined, thunkApi) => {
    try {
      return await treasuryApi.getTreasuryDailySummaryReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Treasury Daily Summary report')
    }
  }
)

export const fetchTreasuryDepositsWithdrawalsReportThunk = createAsyncThunk(
  'treasury/fetchDepositsWithdrawalsReport',
  async (params: TreasuryDepositsWithdrawalsReportQuery | undefined, thunkApi) => {
    try {
      return await treasuryApi.getTreasuryDepositsWithdrawalsReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Treasury Deposits and Withdrawals report')
    }
  }
)

export const fetchTreasurySafeTransfersReportThunk = createAsyncThunk(
  'treasury/fetchSafeTransfersReport',
  async (params: TreasurySafeTransfersReportQuery | undefined, thunkApi) => {
    try {
      return await treasuryApi.getTreasurySafeTransfersReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Treasury Safe Transfers report')
    }
  }
)

export const fetchTreasuryStatementReportThunk = createAsyncThunk(
  'treasury/fetchStatementReport',
  async (params: TreasuryStatementReportQuery | undefined, thunkApi) => {
    try {
      return await treasuryApi.getTreasuryStatementReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Treasury Statement report')
    }
  }
)

export const fetchTreasuryTransactionsReportThunk = createAsyncThunk(
  'treasury/fetchTransactionsReport',
  async (params: TreasuryTransactionsReportQuery | undefined, thunkApi) => {
    try {
      return await treasuryApi.getTreasuryTransactionsReport(params, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to load Treasury Transactions report')
    }
  }
)

export const createTreasuryAccountThunk = createAsyncThunk(
  'treasury/createAccount',
  async (payload: CreateTreasuryAccountRequest, thunkApi) => {
    try {
      return await treasuryApi.createTreasuryAccount(payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to create treasury account')
    }
  }
)

export const toggleTreasuryAccountActiveThunk = createAsyncThunk(
  'treasury/toggleAccountActive',
  async (id: string, thunkApi) => {
    try {
      return await treasuryApi.toggleTreasuryAccountActive(id, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to toggle treasury account')
    }
  }
)

export const reconcileTreasuryAccountThunk = createAsyncThunk(
  'treasury/reconcileAccount',
  async ({ id, payload }: { id: string; payload: ReconcileTreasuryAccountRequest }, thunkApi) => {
    try {
      return await treasuryApi.reconcileTreasuryAccount(id, payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to reconcile treasury account')
    }
  }
)

export const verifySafeDropThunk = createAsyncThunk(
  'treasury/verifySafeDrop',
  async ({ movementId, payload }: { movementId: string; payload: VerifySafeDropRequest }, thunkApi) => {
    try {
      return await treasuryApi.verifySafeDrop(movementId, payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to verify safe drop')
    }
  }
)

export const rejectSafeDropThunk = createAsyncThunk(
  'treasury/rejectSafeDrop',
  async ({ movementId, payload }: { movementId: string; payload: RejectSafeDropRequest }, thunkApi) => {
    try {
      return await treasuryApi.rejectSafeDrop(movementId, payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to reject safe drop')
    }
  }
)

export const createTreasuryTransferThunk = createAsyncThunk(
  'treasury/createTransfer',
  async (payload: TreasuryTransferRequest, thunkApi) => {
    try {
      return await treasuryApi.createTreasuryTransfer(payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to transfer funds')
    }
  }
)

export const createTreasuryBankDepositThunk = createAsyncThunk(
  'treasury/createBankDeposit',
  async (payload: TreasuryBankDepositRequest, thunkApi) => {
    try {
      return await treasuryApi.createTreasuryBankDeposit(payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to record bank deposit')
    }
  }
)

export const createTreasuryWithdrawalThunk = createAsyncThunk(
  'treasury/createWithdrawal',
  async (payload: TreasuryWithdrawalRequest, thunkApi) => {
    try {
      return await treasuryApi.createTreasuryWithdrawal(payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to record withdrawal')
    }
  }
)

export const reverseTreasuryTransactionThunk = createAsyncThunk(
  'treasury/reverseTransaction',
  async ({ id, payload }: { id: string; payload: ReverseTreasuryTransactionRequest }, thunkApi) => {
    try {
      return await treasuryApi.reverseTreasuryTransaction(id, payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to reverse transaction')
    }
  }
)

export const createCashDrawerThunk = createAsyncThunk(
  'treasury/createCashDrawer',
  async (payload: CreateCashDrawerRequest, thunkApi) => {
    try {
      return await treasuryApi.createCashDrawer(payload, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to create cash drawer')
    }
  }
)

export const toggleCashDrawerActiveThunk = createAsyncThunk(
  'treasury/toggleCashDrawerActive',
  async (id: string, thunkApi) => {
    try {
      return await treasuryApi.toggleCashDrawerActive(id, thunkApi.signal)
    } catch (e) {
      return thunkApi.rejectWithValue(e instanceof Error ? e.message : 'Failed to toggle cash drawer')
    }
  }
)

const treasurySlice = createSlice({
  name: 'treasury',
  initialState,
  reducers: {
    clearTreasuryError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTreasuryOverviewThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchTreasuryOverviewThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.accounts = action.payload.accounts
        state.transactions = action.payload.transactions
        state.drawers = action.payload.drawers
      })
      .addCase(fetchTreasuryOverviewThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Failed to load treasury'
      })
      .addCase(fetchTreasuryBalancesReportThunk.pending, (state, action) => {
        state.balancesReportStatus = 'loading'
        state.balancesReportError = null
        state.balancesReportRequestId = action.meta.requestId
        state.balancesReport = null
      })
      .addCase(fetchTreasuryBalancesReportThunk.fulfilled, (state, action) => {
        if (state.balancesReportRequestId !== action.meta.requestId) return
        state.balancesReportStatus = 'succeeded'
        state.balancesReport = action.payload
        state.balancesReportRequestId = null
      })
      .addCase(fetchTreasuryBalancesReportThunk.rejected, (state, action) => {
        if (state.balancesReportRequestId !== action.meta.requestId) return
        state.balancesReportStatus = 'failed'
        state.balancesReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Treasury Balances report'
        state.balancesReportRequestId = null
      })
      .addCase(fetchTreasuryDailySummaryReportThunk.pending, (state, action) => {
        state.dailySummaryReportStatus = 'loading'
        state.dailySummaryReportError = null
        state.dailySummaryReportRequestId = action.meta.requestId
        state.dailySummaryReport = null
      })
      .addCase(fetchTreasuryDailySummaryReportThunk.fulfilled, (state, action) => {
        if (state.dailySummaryReportRequestId !== action.meta.requestId) return
        state.dailySummaryReportStatus = 'succeeded'
        state.dailySummaryReport = action.payload
        state.dailySummaryReportRequestId = null
      })
      .addCase(fetchTreasuryDailySummaryReportThunk.rejected, (state, action) => {
        if (state.dailySummaryReportRequestId !== action.meta.requestId) return
        state.dailySummaryReportStatus = 'failed'
        state.dailySummaryReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Treasury Daily Summary report'
        state.dailySummaryReportRequestId = null
      })
      .addCase(fetchTreasuryDepositsWithdrawalsReportThunk.pending, (state, action) => {
        state.depositsWithdrawalsReportStatus = 'loading'
        state.depositsWithdrawalsReportError = null
        state.depositsWithdrawalsReportRequestId = action.meta.requestId
        state.depositsWithdrawalsReport = null
      })
      .addCase(fetchTreasuryDepositsWithdrawalsReportThunk.fulfilled, (state, action) => {
        if (state.depositsWithdrawalsReportRequestId !== action.meta.requestId) return
        state.depositsWithdrawalsReportStatus = 'succeeded'
        state.depositsWithdrawalsReport = action.payload
        state.depositsWithdrawalsReportRequestId = null
      })
      .addCase(fetchTreasuryDepositsWithdrawalsReportThunk.rejected, (state, action) => {
        if (state.depositsWithdrawalsReportRequestId !== action.meta.requestId) return
        state.depositsWithdrawalsReportStatus = 'failed'
        state.depositsWithdrawalsReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Treasury Deposits and Withdrawals report'
        state.depositsWithdrawalsReportRequestId = null
      })
      .addCase(fetchTreasurySafeTransfersReportThunk.pending, (state, action) => {
        state.safeTransfersReportStatus = 'loading'
        state.safeTransfersReportError = null
        state.safeTransfersReportRequestId = action.meta.requestId
        state.safeTransfersReport = null
      })
      .addCase(fetchTreasurySafeTransfersReportThunk.fulfilled, (state, action) => {
        if (state.safeTransfersReportRequestId !== action.meta.requestId) return
        state.safeTransfersReportStatus = 'succeeded'
        state.safeTransfersReport = action.payload
        state.safeTransfersReportRequestId = null
      })
      .addCase(fetchTreasurySafeTransfersReportThunk.rejected, (state, action) => {
        if (state.safeTransfersReportRequestId !== action.meta.requestId) return
        state.safeTransfersReportStatus = 'failed'
        state.safeTransfersReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Treasury Safe Transfers report'
        state.safeTransfersReportRequestId = null
      })
      .addCase(fetchTreasuryStatementReportThunk.pending, (state, action) => {
        state.statementReportStatus = 'loading'
        state.statementReportError = null
        state.statementReportRequestId = action.meta.requestId
        state.statementReport = null
      })
      .addCase(fetchTreasuryStatementReportThunk.fulfilled, (state, action) => {
        if (state.statementReportRequestId !== action.meta.requestId) return
        state.statementReportStatus = 'succeeded'
        state.statementReport = action.payload
        state.statementReportRequestId = null
      })
      .addCase(fetchTreasuryStatementReportThunk.rejected, (state, action) => {
        if (state.statementReportRequestId !== action.meta.requestId) return
        state.statementReportStatus = 'failed'
        state.statementReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Treasury Statement report'
        state.statementReportRequestId = null
      })
      .addCase(fetchTreasuryTransactionsReportThunk.pending, (state, action) => {
        state.transactionsReportStatus = 'loading'
        state.transactionsReportError = null
        state.transactionsReportRequestId = action.meta.requestId
        state.transactionsReport = null
      })
      .addCase(fetchTreasuryTransactionsReportThunk.fulfilled, (state, action) => {
        if (state.transactionsReportRequestId !== action.meta.requestId) return
        state.transactionsReportStatus = 'succeeded'
        state.transactionsReport = action.payload
        state.transactionsReportRequestId = null
      })
      .addCase(fetchTreasuryTransactionsReportThunk.rejected, (state, action) => {
        if (state.transactionsReportRequestId !== action.meta.requestId) return
        state.transactionsReportStatus = 'failed'
        state.transactionsReportError =
          (action.payload as string) ?? action.error.message ?? 'Failed to load Treasury Transactions report'
        state.transactionsReportRequestId = null
      })
      .addCase(fetchTreasurySnapshotsThunk.fulfilled, (state, action) => {
        state.snapshots = action.payload
      })
      .addMatcher(
        (action) =>
          action.type.startsWith('treasury/') &&
          action.type.endsWith('/pending') &&
          action.type !== 'treasury/fetchOverview/pending' &&
          action.type !== 'treasury/fetchBalancesReport/pending' &&
          action.type !== 'treasury/fetchDailySummaryReport/pending' &&
          action.type !== 'treasury/fetchDepositsWithdrawalsReport/pending' &&
          action.type !== 'treasury/fetchSafeTransfersReport/pending' &&
          action.type !== 'treasury/fetchStatementReport/pending' &&
          action.type !== 'treasury/fetchTransactionsReport/pending',
        (state) => {
          state.actionStatus = 'loading'
          state.error = null
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith('treasury/') &&
          action.type.endsWith('/fulfilled') &&
          action.type !== 'treasury/fetchOverview/fulfilled' &&
          action.type !== 'treasury/fetchBalancesReport/fulfilled' &&
          action.type !== 'treasury/fetchDailySummaryReport/fulfilled' &&
          action.type !== 'treasury/fetchDepositsWithdrawalsReport/fulfilled' &&
          action.type !== 'treasury/fetchSafeTransfersReport/fulfilled' &&
          action.type !== 'treasury/fetchStatementReport/fulfilled' &&
          action.type !== 'treasury/fetchTransactionsReport/fulfilled',
        (state) => {
          state.actionStatus = 'succeeded'
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith('treasury/') &&
          action.type.endsWith('/rejected') &&
          action.type !== 'treasury/fetchOverview/rejected' &&
          action.type !== 'treasury/fetchBalancesReport/rejected' &&
          action.type !== 'treasury/fetchDailySummaryReport/rejected' &&
          action.type !== 'treasury/fetchDepositsWithdrawalsReport/rejected' &&
          action.type !== 'treasury/fetchSafeTransfersReport/rejected' &&
          action.type !== 'treasury/fetchStatementReport/rejected' &&
          action.type !== 'treasury/fetchTransactionsReport/rejected',
        (state, action: { payload?: unknown }) => {
          state.actionStatus = 'failed'
          state.error = (action.payload as string) ?? 'Treasury action failed'
        }
      )
  },
})

export const { clearTreasuryError } = treasurySlice.actions
export const treasuryReducer = treasurySlice.reducer
export default treasurySlice.reducer
