export interface DailyCheckinsArrival {
  reservationId: string;
  guestName: string;
  roomType: string;
  roomNumber: string | null;
  currentStatus: string;
}

export interface DailyCheckinsSummary {
  totalExpectedArrivals: number;
  totalSuccessfulCheckIns: number;
}

export interface DailyCheckinsData {
  summary: DailyCheckinsSummary;
  arrivals: DailyCheckinsArrival[];
  occupancyRate: number;
}

export interface DailyCheckinsResponse {
  isSuccess: boolean;
  message: string;
  data: DailyCheckinsData;
  errors: string[];
}

export interface FinancialSummaryData {
  startDate: string;
  endDate: string;
  totalReservations: number;
  totalRoomRevenue: number;
  totalAdditionalServices: number;
  totalDiscountsGiven: number;
  grossRevenue: number;
  netRevenue: number;
  totalPaymentsCollected: number;
  totalOutstandingBalances: number;
}

export interface KpiMetric {
  currentValue: number
  previousValue: number
  changeValue: number
  changePercentage: number | null
  trend: 'Up' | 'Down' | 'Neutral'
  positiveChange: boolean | null
  percentageOfTotal: number | null
}

export interface KpiDashboardPeriod {
  startDate: string
  endDate: string
  previousStartDate: string
  previousEndDate: string
}

export interface KpiDashboardData {
  period: KpiDashboardPeriod
  currency: string
  occupancy: KpiMetric
  adr: KpiMetric
  revPar: KpiMetric
  averageLos: KpiMetric
  roomRevenue: KpiMetric
  roomNightsSold: KpiMetric
  availableRoomNights: KpiMetric
  cancellationRate: KpiMetric
  noShowRate: KpiMetric
}

// ─── Revenue Analytics ────────────────────────────────────────────────────────

export interface RevenueAnalyticsData {
  period: KpiDashboardPeriod
  currency: string
  netRevenue: KpiMetric
  roomRevenue: KpiMetric
  foodAndBeverageRevenue: KpiMetric
  otherRevenue: KpiMetric
  discounts: KpiMetric
  taxes: KpiMetric
}

// ─── Occupancy Forecast ───────────────────────────────────────────────────────

export interface OccupancyForecastPeriod extends KpiDashboardPeriod {
  numberOfDays: number
  isSingleDay: boolean
}

export interface OccupancyForecastPoint {
  value: number
  targetDate: string
  label: string
}

export interface OccupancyForecastSummary {
  averageOccupancyRate: KpiMetric
  averageLos: KpiMetric
  roomNights: KpiMetric
  expectedArrivals: OccupancyForecastPoint
  expectedDepartures: OccupancyForecastPoint
}

export interface ForecastDay {
  date: string
  dayOfWeek: string
  dayNumber: number
  forecastOccupiedRoomNights: number
  availableRoomNights: number
  occupancyPercentage: number
  level: 'Low' | 'Moderate' | 'High'
}

export interface OccupancyTrendPoint {
  date: string
  occupancyPercentage: number
  comparisonDate: string
  samePeriodLastYearPercentage: number
}

export interface OccupancyForecastData {
  period: OccupancyForecastPeriod
  summary: OccupancyForecastSummary
  forecastDays: ForecastDay[]
  occupancyTrend: {
    trendDays: number
    startDate: string
    endDate: string
    points: OccupancyTrendPoint[]
  }
}

// ─── Pace Report ──────────────────────────────────────────────────────────────

export interface PaceSummary {
  currentOnBooksRoomNights: number
  previousYearOnBooksRoomNights: number | null
  paceVarianceRoomNights: number | null
  paceVariancePercentage: number | null
  averageLeadTimeDays: number
  reservationCount: number
  availableRoomNights: number
  onBooksPercentage: number
  isComparisonAvailable: boolean
}

export interface WeeklyPace {
  startDate: string
  endDate: string
  currentOnBooksRoomNights: number
  previousYearOnBooksRoomNights: number | null
  varianceRoomNights: number | null
  variancePercentage: number | null
  availableRoomNights: number
  onBooksPercentage: number
  isComparisonAvailable: boolean
}

export interface PickupTrendPoint {
  date: string
  onBooksRoomNights: number
  pickupRoomNights: number | null
  previousYearOnBooksRoomNights: number | null
  previousYearPickupRoomNights: number | null
  isComparisonAvailable: boolean
}

export interface PaceCoverage {
  isAuthoritative: boolean
  currentCoverageComplete: boolean
  previousYearCoverageComplete: boolean
  coverageStartsAtUtc: string | null
  missingHistoryReservationCount: number
  comparisonAvailable: boolean
  warnings: string[]
}

export interface PaceReportData {
  period: { startDate: string; endDate: string }
  snapshotDate: string
  trendDays: number
  summary: PaceSummary
  weeklyPace: WeeklyPace[]
  pickupTrend: PickupTrendPoint[]
  coverage: PaceCoverage
  warnings: string[]
}

// ─── Channel Performance ──────────────────────────────────────────────────────

export interface ChannelSummary {
  totalBookings: number
  totalRevenue: number
  currency: string
  adr: number
  averageLengthOfStay: number
  cancellationRate: number
  noShowRate: number
  cancellationRateAvailable: boolean
  noShowRateAvailable: boolean
}

export interface ChannelData {
  channelKey: string
  channelName: string
  bookingCount: number
  bookingPercentage: number
  roomNights: number
  revenue: number
  revenuePercentage: number
  roomRevenue: number
  adr: number
  revPar: number
  cancellationRate: number
  noShowRate: number
  conversionRate: number | null
  cancellationRateAvailable: boolean
  noShowRateAvailable: boolean
  conversionRateAvailable: boolean
}

export interface ChannelCapabilities {
  conversionRateAvailable: boolean
  noShowRateAvailable: boolean
}

export interface ChannelPerformanceData {
  period: { startDate: string; endDate: string }
  summary: ChannelSummary
  channels: ChannelData[]
  capabilities: ChannelCapabilities
  warnings: string[]
}

// ─── Cancellation & No Show ───────────────────────────────────────────────────

export interface CancellationSummaryMetric {
  currentValue: number | null
  previousValue: number | null
  changeValue: number | null
  changePercentage: number | null
  trend: 'Up' | 'Down' | 'Neutral'
  positiveChange: boolean | null
  available: boolean
}

export interface CancellationSummaryCards {
  cancellationRate: CancellationSummaryMetric
  cancelledBookings: CancellationSummaryMetric
  cancelledLostRevenue: CancellationSummaryMetric
  noShowRate: CancellationSummaryMetric
  noShowBookings: CancellationSummaryMetric
  noShowLostRevenue: CancellationSummaryMetric
}

export interface CancellationTrendPoint {
  date: string
  cancelledBookings: number
  eligibleBookings: number
  cancellationRate: number
}

export interface CancellationReason {
  reason: string
  count: number
  percentage: number
}

export interface NoShowTrendPoint {
  date: string
  noShowBookings: number
  eligibleBookings: number
  noShowRate: number
}

export interface CancellationChannelData {
  channelKey: string
  channelName: string
  eligibleBookings: number
  cancelledBookings: number
  cancellationRate: number
  lostRevenue: number | null
  lostRevenueAvailable: boolean
}

export interface NoShowChannelData {
  channelKey: string
  channelName: string
  eligibleBookings: number
  noShowBookings: number
  noShowRate: number
  lostRevenue: number | null
  lostRevenueAvailable: boolean
}

export interface CombinedSummarySection {
  bookingCount: number
  rate: number
  lostRevenue: number | null
  lostRevenuePercentageOfTotalRevenue: number | null
  lostRevenueAvailable: boolean
}

export interface CombinedSummaryData {
  cancelled: CombinedSummarySection
  noShow: CombinedSummarySection
  combined: CombinedSummarySection
}

export interface CancellationReportCapabilities {
  cancellationReasonsAvailable: boolean
  noShowAvailable: boolean
  noShowTrendAvailable: boolean
  cancelledLostRevenueAvailable: boolean
  noShowLostRevenueAvailable: boolean
}

export interface CancellationReportData {
  period: { startDate: string; endDate: string }
  summaryCards: CancellationSummaryCards
  cancellationTrend: CancellationTrendPoint[]
  cancellationReasons: CancellationReason[]
  noShowTrend: NoShowTrendPoint[] | null
  cancellationByChannel: CancellationChannelData[]
  noShowByChannel: NoShowChannelData[]
  combinedSummary: CombinedSummaryData
  capabilities: CancellationReportCapabilities
  warnings: string[]
}

// ─── Production Report ────────────────────────────────────────────────────────

export interface ProductionReportRow {
  sourceName: string
  bookingType: string
  roomNights: number
  adr: number
  revenue: number
  contributionPercentage: number
}

export interface ProductionReportData {
  totalRevenue: number
  totalRoomNights: number
  averageADR: number
  totalSources: number
  rows: ProductionReportRow[]
}

export interface ProductionReportParams {
  startDate?: string
  endDate?: string
  corporateAccountId?: string
  roomTypeId?: string
  bookingType?: string
}

// ─── Management Dashboard & LOS Reports ──────────────────────────────────────

export interface DailyRoomNightSummary {
  stayDate: string
  roomTypeId: string | null
  roomTypeName: string | null
  roomRevenue: number
  roomsSold: number
  occupiedRooms: number
  forecastRooms: number
  physicalRooms: number
  maintenanceRooms: number
  availableRooms: number
  occupancyRate: number
  adr: number
  revPar: number
}

export interface ManagementDashboardData {
  startDate: string
  endDateExclusive: string
  mode: string | null
  roomRevenue: number
  roomsSold: number
  occupiedRooms: number
  availableRoomNights: number
  adr: number
  revPar: number
  occupancyRate: number
  averageLos: number
  daily: DailyRoomNightSummary[] | null
}

export interface LosDailyPoint {
  stayDate: string
  reservations: number
  totalNights: number
  averageLos: number
}

export interface LosReportData {
  startDate: string
  endDateExclusive: string
  reservationCount: number
  totalNights: number
  averageLos: number
  daily: LosDailyPoint[] | null
}

export interface ManagementReportParams {
  startDate: string
  endDate: string
  roomTypeId?: string
  sourceType?: string
}

// ─── Reservation Period Report ────────────────────────────────────────────────

export interface ReservationsPeriodSummary {
  totalReservations: number
  totalRooms: number
  totalNights: number
  totalAdults: number
  totalChildren: number
  totalReservationAmount: number
  totalPaid: number
  totalDeposit: number
  totalOutstandingBalance: number
  expectedArrivalsCount: number
  actualArrivalsCount: number
  expectedDeparturesCount: number
  actualDeparturesCount: number
  currency: string
}

export interface ReservationPeriodRow {
  reservationId: string
  reservationNumber: string
  guestId: string
  guestName: string
  roomNumber: string | null
  roomTypeId: string
  roomType: string
  checkInDate: string
  checkOutDate: string
  actualCheckInAt: string | null
  actualCheckOutAt: string | null
  numberOfNights: number
  roomsCount: number
  adults: number
  children: number
  ratePerNight: number
  totalReservationAmount: number
  totalPaid: number
  deposit: number
  outstandingBalance: number
  currency: string
  reservationStatus: string
  bookingSource: string
  isActualArrival: boolean
  isActualDeparture: boolean
  createdAt: string
}

export interface ReservationsPeriodReport {
  reportType: string
  reportTitle: string
  fromDate: string
  toDate: string
  businessDate: string
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  summary: ReservationsPeriodSummary
  items: ReservationPeriodRow[]
}

export interface ReservationsPeriodParams {
  fromDate?: string
  toDate?: string
  businessDate?: string
  status?: string
  roomTypeId?: string
  guestId?: string
  guestName?: string
  reservationNumber?: string
  sourceType?: string
  channelCode?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortDirection?: string
}

// ─── Daily Occupancy Report ───────────────────────────────────────────────────

export interface DailyOccupancySummary {
  totalInventoryRoomNights: number
  outOfOrderRoomNights: number
  sellableRoomNights: number
  occupiedRoomNights: number
  bookedRoomNights: number
  roomNightsSold: number
  availableRoomNights: number
  occupancyPercentage: number
  roomRevenue: number
  adr: number
  revPar: number
  completedStays: number
  totalCompletedStayNights: number
  averageLengthOfStay: number
  currency: string
}

export interface DailyOccupancyRow {
  date: string
  totalInventoryRooms: number
  outOfOrderRooms: number
  sellableRoomNights: number
  occupiedRooms: number
  bookedRooms: number
  roomNightsSold: number
  availableRooms: number
  occupancyPercentage: number
  roomRevenue: number
  adr: number
  revPar: number
}

export interface DailyOccupancyReport {
  reportType: string
  reportTitle: string
  fromDate: string
  toDate: string
  businessDate: string
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  summary: DailyOccupancySummary
  dailyRows: DailyOccupancyRow[]
}

export interface DailyOccupancyReportParams {
  fromDate?: string
  toDate?: string
  businessDate?: string
  roomTypeId?: string
  blockType?: string
  page?: number
  pageSize?: number
}

// ─── Daily Revenue Report ─────────────────────────────────────────────────────

export interface DailyRevenueSummary {
  totalNetRevenue: number
  totalTax: number
  totalGrossRevenue: number
  totalCollectedPayments: number
  totalDepositsReceived: number
  totalUnappliedDeposits: number
  totalRefunds: number
  totalDiscounts: number
  totalOutstandingBalance: number
  transactionCount: number
  currency: string
}

export interface DailyRevenuePeriodRow {
  periodKey: string
  periodLabel: string
  transactionCount: number
  roomRevenueNet: number
  restaurantRevenueNet: number
  roomServiceRevenueNet: number
  otherServicesRevenueNet: number
  totalNetRevenue: number
  totalTax: number
  totalGrossRevenue: number
}

export interface DailyRevenueReport {
  reportType: string
  reportTitle: string
  fromDate: string
  toDate: string
  businessDate: string | null
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  summary: DailyRevenueSummary
  periodRows: DailyRevenuePeriodRow[]
}

export interface DailyRevenueReportApiResponse extends DailyRevenueReport {
  chargeRows: unknown[]
  breakdownRows: unknown[]
  paymentMethodRows: unknown[]
  discountRows: unknown[]
  refundRows: unknown[]
  ledgerRows: unknown[]
}

export interface DailyRevenueReportParams {
  fromDate?: string
  toDate?: string
  businessDate?: string
  departmentType?: string
  roomTypeId?: string
  paymentMethod?: string
  corporateAccountId?: string
  reservationNumber?: string
  page?: number
  pageSize?: number
}

// ─── Management Department Performance Report ────────────────────────────────

export interface DepartmentPerformanceRow {
  referenceId: string
  referenceNumber: string
  date: string
  category: string
  titleOrGuest: string
  status: string
  notes: string | null
  amount: number
  secondaryAmount: number
  percentage: number
  currency: string
}

export interface DepartmentPerformanceReport {
  reportType: string
  reportTitle: string
  fromDate: string
  toDate: string
  businessDate: string | null
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  totalAmount: number
  kpiSummary: null
  rows: DepartmentPerformanceRow[]
}

export interface DepartmentPerformanceReportParams {
  fromDate?: string
  toDate?: string
  businessDate?: string
  roomTypeId?: string
  floor?: number
  employeeUserId?: string
  page?: number
  pageSize?: number
}

export type ReservationsWithoutDepositReport = DepartmentPerformanceReport
export type ReservationsWithoutDepositReportParams = DepartmentPerformanceReportParams

