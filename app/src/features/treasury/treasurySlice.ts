import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as treasuryApi from '../../shared/apis/treasuryApi'
import type {
  CashDrawerDto,
  CreateCashDrawerRequest,
  CreateTreasuryAccountRequest,
  ReconcileTreasuryAccountRequest,
  RejectSafeDropRequest,
  ReverseTreasuryTransactionRequest,
  TreasuryAccountDto,
  TreasuryBankDepositRequest,
  TreasuryDailySnapshotDto,
  TreasuryTransactionDto,
  TreasuryTransactionsQueryParams,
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
}

const initialState: TreasuryState = {
  accounts: [],
  transactions: [],
  snapshots: [],
  drawers: [],
  status: 'idle',
  actionStatus: 'idle',
  error: null,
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
      .addCase(fetchTreasurySnapshotsThunk.fulfilled, (state, action) => {
        state.snapshots = action.payload
      })
      .addMatcher(
        (action) => action.type.startsWith('treasury/') && action.type.endsWith('/pending') && action.type !== 'treasury/fetchOverview/pending',
        (state) => {
          state.actionStatus = 'loading'
          state.error = null
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('treasury/') && action.type.endsWith('/fulfilled') && action.type !== 'treasury/fetchOverview/fulfilled',
        (state) => {
          state.actionStatus = 'succeeded'
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('treasury/') && action.type.endsWith('/rejected') && action.type !== 'treasury/fetchOverview/rejected',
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
