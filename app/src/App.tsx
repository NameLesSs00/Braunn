import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { DashboardPage } from './pages/dashboard/DashboardPage'
import { ComplaintsPage } from './pages/complaints/ComplaintsPage'
import { ReservationsPage } from './pages/reservations/ReservationsPage'
import { GroupReservationDetailsPage } from './pages/groupReservations/GroupReservationDetailsPage'
import { RoomPlanPage } from './pages/roomPlan/RoomPlanPage'
import { GuestsPage } from './pages/guests/GuestsPage'
import { HousekeepingPage } from './pages/housekeeping/HousekeepingPage'
import { ServicesRequestsPage } from './pages/servicesRequests/ServicesRequestsPage'
import { MaintenancePage } from './pages/maintenance/MaintenancePage'
import { ReportsPage } from './pages/reports/ReportsPage'
import { InvoicesPage } from './pages/invoices/InvoicesPage'
import { InHouseListPage } from './pages/inHouseList/InHouseListPage'
import { RoomAllocationPage } from './pages/roomAllocation/RoomAllocationPage'
import { RoomAllocationDetailsPage } from './pages/roomAllocation/RoomAllocationDetailsPage'
import { GroupRoomAllocationPage } from './pages/roomAllocation/GroupRoomAllocationPage'
import { SalesRevenueDashboardPage } from './pages/salesRevenue/SalesRevenueDashboardPage'
import { RateCalendarPage } from './pages/salesRevenue/RateCalendarPage'
import { RoomTypesPage } from './pages/salesRevenue/RoomTypesPage'
import { PricingPage } from './pages/salesRevenue/PricingPage'
import { CorporateAccountPage } from './pages/salesRevenue/CorporateAccountPage'
import { CorporateContractDetailsPage } from './pages/salesRevenue/CorporateContractDetailsPage'
import { GroupContractsPage } from './pages/salesRevenue/GroupContractsPage'
import { ProductionReportPage } from './pages/salesRevenue/ProductionReportPage'
import { DiscountsPage } from './pages/salesRevenue/DiscountsPage'
import { CorporateCancellationPoliciesPage } from './pages/policies/CorporateCancellationPoliciesPage'
import { EarlyCheckoutPoliciesPage } from './pages/policies/EarlyCheckoutPoliciesPage'
import { RoomChangePoliciesPage } from './pages/policies/RoomChangePoliciesPage'
import { LateCheckoutPoliciesPage } from './pages/policies/LateCheckoutPoliciesPage'
import { ExtendStayPoliciesPage } from './pages/policies/ExtendStayPoliciesPage'
import { alternateRoutes, routes } from './shared/lib/routes'
import { DashboardLayout } from './widgets/layout/DashboardLayout/DashboardLayout'
import { LaundryLayout } from './widgets/layout/LaundryLayout/LaundryLayout'
import { MaintenanceLayout } from './widgets/layout/MaintenanceLayout/MaintenanceLayout'
import { LoginPage } from './pages/auth/LoginPage'
import { AuthGuard } from './shared/ui/AuthGuard'
import { PreventiveMaintenancePageContent } from './pages/maintenance/PreventiveMaintenancePageContent'

import { MaintenanceDashboardPage } from './pages/maintenance/MaintenanceDashboardPage'
import { NewMaintenanceRequestPage } from './pages/maintenance/NewMaintenanceRequestPage'
import { WorkOrderDashboardPage } from './pages/maintenance/WorkOrderDashboardPage'
import { MaintenanceInventoryPage } from './pages/maintenance/MaintenanceInventoryPage'
import { MaintenancePurchasesPage } from './pages/maintenance/MaintenancePurchasesPage'
import { AssetCategoriesPage } from './pages/maintenance/AssetCategoriesPage'
import { AssetsEquipmentPage } from './pages/maintenance/AssetsEquipmentPage'
import MaintenanceRequestDetailsPage from './pages/maintenance/MaintenanceRequestDetailsPage'
import { NotificationsPage } from './pages/maintenance/NotificationsPage'
import { LaundryOverviewPage } from './pages/laundry/overview/LaundryOverviewPage'
import { RoomRequestsPage } from './pages/laundry/roomRequests/RoomRequestsPage'
import { InventoryLaundryPage } from './pages/laundry/inventory/InventoryLaundryPage'
import { LaundryPurchasesPage } from './pages/laundry/purchases/LaundryPurchasesPage'
import { SettingsLaundryPage } from './pages/laundry/settings/SettingsLaundryPage'
import { HousekeepingLayout } from './widgets/layout/HousekeepingLayout/HousekeepingLayout'
import { DashboardHKPage } from './pages/HKPages/dashboard/DashboardHKPage'
import { CleaningTasksHKPage } from './pages/HKPages/cleaningTasks/CleaningTasksHKPage'
import { GuestRequestsHKPage } from './pages/HKPages/guestRequests/GuestRequestsHKPage'
import { FoundsAndLostHKPage } from './pages/HKPages/foundsAndLost/FoundsAndLostHKPage'
import { InventoryHKPage } from './pages/HKPages/inventory/InventoryHKPage'
import { PurchasesHKPage } from './pages/HKPages/purchases/PurchasesHKPage'
import { SettingsHKPage } from './pages/HKPages/settings/SettingsHKPage'
import { RoomStatusHKPage } from './pages/HKPages/roomStatus/RoomStatusHKPage'
import { HousekeepingReportsPage } from './pages/HKPages/reports/HousekeepingReportsPage'
import { HRMLayout } from './widgets/layout/HRMLayout/HRMLayout'
import { DashboardHRMPage } from './pages/HRMPages/dashboard/DashboardHRMPage'
import { EmployeesHRMPage } from './pages/HRMPages/employees/EmployeesHRMPage'
import { ShiftManagementHRMPage } from './pages/HRMPages/shiftManagement/ShiftManagementHRMPage'
import { AttendanceHRMPage } from './pages/HRMPages/attendance/AttendanceHRMPage'
import { LeaveManagementHRMPage } from './pages/HRMPages/leaveManagement/LeaveManagementHRMPage'
import { SalaryIncrementsHRMPage } from './pages/HRMPages/salaryIncrements/SalaryIncrementsHRMPage'
import { PayrollHRMPage } from './pages/HRMPages/payroll/PayrollHRMPage'
import { SettingHRMPage } from './pages/HRMPages/setting/SettingHRMPage'
import { DepartmentsTab } from './pages/HRMPages/setting/tabs/DepartmentsTab'
import { ShiftsTab } from './pages/HRMPages/setting/tabs/ShiftsTab'
import { PositionsTab } from './pages/HRMPages/setting/tabs/PositionsTab'
import { RestaurantPOSPage } from './pages/POSPages/restaurant/RestaurantPOSPage'
import { CashierPOSView } from './pages/POSPages/restaurant/components/CashierPOSView'
import { SystemSelectionPage } from './pages/systems/SystemSelectionPage'
import { PurchaseDashboardPage } from './pages/PurchasePages/dashboard/PurchaseDashboardPage'
import { SuppliersPurchasePage } from './pages/PurchasePages/suppliers/SuppliersPurchasePage'
import { SupplierPurchasesPage } from './pages/PurchasePages/supplierPurchases/SupplierPurchasesPage'
import { PurchasingAdvancesPage } from './pages/PurchasePages/advances/PurchasingAdvancesPage'
import { PurchasingInstallmentsPage } from './pages/PurchasePages/installments/PurchasingInstallmentsPage'
import { PurchasingTransactionsPage } from './pages/PurchasePages/transactions/PurchasingTransactionsPage'
import { PurchasingTransfersPage } from './pages/PurchasePages/transfers/PurchasingTransfersPage'
import { AccountingDashboardPage } from './pages/AccountingPages/dashboard/AccountingDashboardPage'
import { RoomManagementPage } from './pages/AccountingPages/roomManagement/RoomManagementPage'
import { SalesAndRevenueDashboardPage } from './pages/SalesAndRevenuePages/dashboard/SalesAndRevenueDashboardPage'
import { OwnersPage } from './pages/AccountingPages/owners/OwnersPage'
import { NightAuditLayout } from './widgets/layout/NightAuditLayout/NightAuditLayout'
import { NightAuditDashboardPage } from './pages/nightAudit/dashboard/NightAuditDashboardPage'
import { NightAuditReportsPage } from './pages/nightAudit/reports/NightAuditReportsPage'
import { CashierReconciliationPage } from './pages/nightAudit/cashierReconciliation/CashierReconciliationPage'
import { PreAuditExceptionsPage } from './pages/nightAudit/exceptions/PreAuditExceptionsPage'
import { NoShowsAuditPage } from './pages/nightAudit/noShows/NoShowsAuditPage'
import { CorporateAllotmentsAuditPage } from './pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage'
import { TrialBalanceAuditPage } from './pages/nightAudit/trialBalance/TrialBalanceAuditPage'
import { TreasuryManagementPage } from './pages/AccountingPages/treasury/TreasuryManagementPage'
import { CorporateBillingPage } from './pages/AccountingPages/corporateBilling/CorporateBillingPage'

export default function App() {
  const posAliases = [
    { from: alternateRoutes.pos.root, to: routes.pos.root },
    { from: alternateRoutes.pos.menu, to: routes.pos.menu },
    { from: alternateRoutes.pos.orders, to: routes.pos.orders },
    { from: alternateRoutes.pos.tableReservation, to: routes.pos.tableReservation },
    { from: alternateRoutes.pos.guestMeals, to: routes.pos.guestMeals },
    { from: alternateRoutes.pos.admin.dashboard, to: routes.pos.admin.dashboard },
    { from: alternateRoutes.pos.admin.liveOrders, to: routes.pos.admin.liveOrders },
    { from: alternateRoutes.pos.admin.reservationsMeals, to: routes.pos.admin.reservationsMeals },
    { from: alternateRoutes.pos.admin.menuManagement, to: routes.pos.admin.menuManagement },
    { from: alternateRoutes.pos.admin.inventory, to: routes.pos.admin.inventory },
    { from: alternateRoutes.pos.admin.reports, to: routes.pos.admin.reports },
    { from: alternateRoutes.pos.admin.settings.root, to: routes.pos.admin.settings.root },
    { from: alternateRoutes.pos.admin.settings.units, to: routes.pos.admin.settings.units },
    { from: alternateRoutes.pos.admin.settings.materials, to: routes.pos.admin.settings.materials },
    { from: alternateRoutes.pos.admin.settings.meals, to: routes.pos.admin.settings.meals },
    { from: alternateRoutes.pos.admin.products, to: routes.pos.admin.products },
    { from: alternateRoutes.pos.admin.warehouse, to: routes.pos.admin.warehouse },
    { from: alternateRoutes.pos.admin.coupons.root, to: routes.pos.admin.coupons.root },
    { from: alternateRoutes.pos.admin.coupons.list, to: routes.pos.admin.coupons.list },
    { from: alternateRoutes.pos.admin.coupons.sales, to: routes.pos.admin.coupons.sales },
  ]

  const pmsAliases = [
    { from: alternateRoutes.dashboard, to: routes.dashboard },
    { from: alternateRoutes.reservations, to: routes.reservations },
    { from: alternateRoutes.groupReservations, to: routes.groupReservations },
    { from: alternateRoutes.roomPlan, to: routes.roomPlan },
    { from: alternateRoutes.guests, to: routes.guests },
    { from: alternateRoutes.reports, to: routes.reports },
    { from: alternateRoutes.invoices, to: routes.invoices },
    { from: alternateRoutes.complaints, to: routes.complaints },
    { from: alternateRoutes.housekeeping, to: routes.housekeeping },
    { from: alternateRoutes.servicesRequests, to: routes.servicesRequests },
    { from: alternateRoutes.inHouseList, to: routes.inHouseList },
    { from: alternateRoutes.roomAllocation, to: routes.roomAllocation },
    { from: alternateRoutes.roomAllocationGroup, to: routes.roomAllocationGroup },
    { from: alternateRoutes.salesRevenue.dashboard, to: routes.salesRevenue.dashboard },
    { from: alternateRoutes.salesRevenue.rateCalendar, to: routes.salesRevenue.rateCalendar },
    { from: alternateRoutes.salesRevenue.roomTypes, to: routes.salesRevenue.roomTypes },
    { from: alternateRoutes.salesRevenue.pricing, to: routes.salesRevenue.pricing },
    { from: alternateRoutes.salesRevenue.corporateAccount, to: routes.salesRevenue.corporateAccount },
    { from: alternateRoutes.salesRevenue.corporateContractDetails, to: routes.salesRevenue.corporateContractDetails },
    { from: alternateRoutes.salesRevenue.groupContracts, to: routes.salesRevenue.groupContracts },
    { from: alternateRoutes.salesRevenue.productionReport, to: routes.salesRevenue.productionReport },
    { from: alternateRoutes.salesRevenue.discounts, to: routes.salesRevenue.discounts },
    { from: alternateRoutes.policies.corporateCancellation, to: routes.policies.corporateCancellation },
    { from: alternateRoutes.policies.earlyCheckout, to: routes.policies.earlyCheckout },
    { from: alternateRoutes.policies.roomChange, to: routes.policies.roomChange },
    { from: alternateRoutes.policies.lateCheckout, to: routes.policies.lateCheckout },
    { from: alternateRoutes.policies.extendStay, to: routes.policies.extendStay },
  ]

  const laundryAliases = [
    { from: alternateRoutes.laundry.root, to: routes.laundry.overview },
    { from: alternateRoutes.laundry.overview, to: routes.laundry.overview },
    { from: alternateRoutes.laundry.roomRequests, to: routes.laundry.roomRequests },
    { from: alternateRoutes.laundry.inventory, to: routes.laundry.inventory },
    { from: alternateRoutes.laundry.purchases, to: routes.laundry.purchases },
    { from: alternateRoutes.laundry.settings, to: routes.laundry.settings },
  ]

  const hrmAliases = [
    { from: alternateRoutes.hrm.root, to: routes.hrm.dashboard },
    { from: alternateRoutes.hrm.dashboard, to: routes.hrm.dashboard },
    { from: alternateRoutes.hrm.employees, to: routes.hrm.employees },
    { from: alternateRoutes.hrm.shiftManagement, to: routes.hrm.shiftManagement },
    { from: alternateRoutes.hrm.attendance, to: routes.hrm.attendance },
    { from: alternateRoutes.hrm.leaveManagement, to: routes.hrm.leaveManagement },
    { from: alternateRoutes.hrm.salaryIncrements, to: routes.hrm.salaryIncrements },
    { from: alternateRoutes.hrm.payroll, to: routes.hrm.payroll },
    { from: alternateRoutes.hrm.setting.root, to: routes.hrm.setting.departments },
    { from: alternateRoutes.hrm.setting.departments, to: routes.hrm.setting.departments },
    { from: alternateRoutes.hrm.setting.shifts, to: routes.hrm.setting.shifts },
    { from: alternateRoutes.hrm.setting.positions, to: routes.hrm.setting.positions },
  ]

  const hkAliases = [
    { from: alternateRoutes.hk.root, to: routes.hk.dashboard },
    { from: alternateRoutes.hk.dashboard, to: routes.hk.dashboard },
    { from: alternateRoutes.hk.roomStatus, to: routes.hk.roomStatus },
    { from: alternateRoutes.hk.cleaningTasks, to: routes.hk.cleaningTasks },
    { from: alternateRoutes.hk.guestRequests, to: routes.hk.guestRequests },
    { from: alternateRoutes.hk.foundsAndLost, to: routes.hk.foundsAndLost },
    { from: alternateRoutes.hk.inventory, to: routes.hk.inventory },
    { from: alternateRoutes.hk.purchases, to: routes.hk.purchases },
    { from: alternateRoutes.hk.settings, to: routes.hk.settings },
    { from: alternateRoutes.hk.reports, to: routes.hk.reports },
  ]

  const maintenanceAliases = [
    { from: alternateRoutes.maintenance.root, to: routes.maintenance.dashboard },
    { from: alternateRoutes.maintenance.dashboard, to: routes.maintenance.dashboard },
    { from: alternateRoutes.maintenance.requests, to: routes.maintenance.requests },
    { from: alternateRoutes.maintenance.preventive, to: routes.maintenance.preventive },
    { from: alternateRoutes.maintenance.newRequest, to: routes.maintenance.newRequest },
    { from: alternateRoutes.maintenance.workOrders, to: routes.maintenance.workOrders },
    { from: alternateRoutes.maintenance.inventory, to: routes.maintenance.inventory },
    { from: alternateRoutes.maintenance.purchases, to: routes.maintenance.purchases },
    { from: alternateRoutes.maintenance.categories, to: routes.maintenance.categories },
    { from: alternateRoutes.maintenance.assets, to: routes.maintenance.assets },
    { from: alternateRoutes.maintenance.notifications, to: routes.maintenance.notifications },
  ]

  const nightAuditAliases = [
    { from: alternateRoutes.nightAudit.root, to: routes.nightAudit.dashboard },
    { from: alternateRoutes.nightAudit.dashboard, to: routes.nightAudit.dashboard },
    { from: alternateRoutes.nightAudit.reports, to: routes.nightAudit.reports },
    { from: alternateRoutes.nightAudit.cashierReconciliation, to: routes.nightAudit.cashierReconciliation },
    { from: alternateRoutes.nightAudit.exceptions, to: routes.nightAudit.exceptions },
    { from: alternateRoutes.nightAudit.noShows, to: routes.nightAudit.noShows },
    { from: alternateRoutes.nightAudit.corporateAllotments, to: routes.nightAudit.corporateAllotments },
    { from: alternateRoutes.nightAudit.trialBalance, to: routes.nightAudit.trialBalance },
  ]

  return (
    <BrowserRouter>
      <Routes>
        <Route path={routes.root} element={<LoginPage />} />
        <Route path={routes.login} element={<LoginPage />} />
        <Route element={<AuthGuard />}>
          <Route path={routes.systems} element={<SystemSelectionPage />} />

          {/* Purchase Module */}
          <Route path={routes.purchase.root} element={<Navigate to={routes.purchase.dashboard} replace />} />
          <Route path={routes.purchase.dashboard} element={<PurchaseDashboardPage />} />
          <Route path={routes.purchase.suppliers} element={<SuppliersPurchasePage />} />
          <Route path={routes.purchase.supplierPurchases} element={<SupplierPurchasesPage />} />
          <Route path={routes.purchase.advances} element={<PurchasingAdvancesPage />} />
          <Route path={routes.purchase.installments} element={<PurchasingInstallmentsPage />} />
          <Route path={routes.purchase.transactions} element={<PurchasingTransactionsPage />} />
          <Route path={routes.purchase.transfers} element={<PurchasingTransfersPage />} />

          {/* Accounting Module */}
          <Route path={routes.accounting.root} element={<Navigate to={routes.accounting.dashboard} replace />} />
          <Route path={routes.accounting.dashboard} element={<AccountingDashboardPage />} />
          <Route path={routes.accounting.roomManagement} element={<RoomManagementPage />} />
          <Route path={routes.accounting.owners} element={<OwnersPage />} />
          <Route path={routes.accounting.treasury} element={<TreasuryManagementPage />} />
          <Route path={routes.accounting.corporateBilling} element={<CorporateBillingPage />} />
          {alternateRoutes.accounting.treasury === routes.accounting.treasury ? null : (
            <Route
              path={alternateRoutes.accounting.treasury}
              element={<Navigate to={routes.accounting.treasury} replace />}
            />
          )}

          {/* Sales & Revenue Module */}
          <Route path={routes.salesAndRevenue.root} element={<Navigate to={routes.salesAndRevenue.dashboard} replace />} />
          <Route path={routes.salesAndRevenue.dashboard} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.rateCalendar} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.roomTypes} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.pricing} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.discounts} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.corporateAccount} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.corporateContractDetails} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.groupContracts} element={<SalesAndRevenueDashboardPage />} />
          <Route path={routes.salesAndRevenue.productionReport} element={<SalesAndRevenueDashboardPage />} />

          {posAliases.map(({ from, to }) => (
            from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}

          <Route path={routes.pos.root} element={<RestaurantPOSPage />}>
            <Route index element={<Navigate to={routes.pos.menu} replace />} />
            <Route path={routes.pos.menu} element={<CashierPOSView section="Menu" />} />
            <Route path={routes.pos.orders} element={<CashierPOSView section="Orders" />} />
            <Route path={routes.pos.tableReservation} element={<CashierPOSView section="Table Reservation" />} />
            <Route path={routes.pos.guestMeals} element={<CashierPOSView section="Guest Meals" />} />
            <Route path={routes.pos.admin.dashboard} element={null} />
            <Route path={routes.pos.admin.liveOrders} element={null} />
            <Route path={routes.pos.admin.reservationsMeals} element={null} />
            <Route path={routes.pos.admin.menuManagement} element={null} />
            <Route path={routes.pos.admin.inventory} element={null} />
            <Route path={routes.pos.admin.reports} element={null} />
            <Route path={routes.pos.admin.settings.root} element={null} />
            <Route path={routes.pos.admin.settings.units} element={null} />
            <Route path={routes.pos.admin.settings.materials} element={null} />
            <Route path={routes.pos.admin.settings.meals} element={null} />
            <Route path={routes.pos.admin.products} element={null} />
            <Route path={routes.pos.admin.warehouse} element={null} />
            <Route path={routes.pos.admin.coupons.root} element={null} />
            <Route path={routes.pos.admin.coupons.list} element={null} />
            <Route path={routes.pos.admin.coupons.sales} element={null} />
          </Route>

          <Route element={<DashboardLayout />}>
            {pmsAliases.map(({ from, to }) => (
              from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            {alternateRoutes.groupReservationDetails === routes.groupReservationDetails ? null : (
              <Route path={alternateRoutes.groupReservationDetails} element={<GroupReservationDetailsPage />} />
            )}
            {alternateRoutes.roomAllocationDetails === routes.roomAllocationDetails ? null : (
              <Route path={alternateRoutes.roomAllocationDetails} element={<RoomAllocationDetailsPage />} />
            )}
            <Route path={routes.dashboard} element={<DashboardPage />} />
            <Route path={routes.reservations} element={<ReservationsPage />} />
            <Route path={routes.groupReservations} element={<Navigate to={`${routes.reservations}?tab=group`} replace />} />
            <Route path={routes.groupReservationDetails} element={<GroupReservationDetailsPage />} />
            <Route path={routes.roomPlan} element={<RoomPlanPage />} />
            <Route path={routes.guests} element={<GuestsPage />} />
            <Route path={routes.reports} element={<ReportsPage />} />
            <Route path={routes.invoices} element={<InvoicesPage />} />
            <Route path={routes.complaints} element={<ComplaintsPage />} />
            <Route path={routes.housekeeping} element={<HousekeepingPage />} />
            <Route path={routes.servicesRequests} element={<ServicesRequestsPage />} />
            <Route path={routes.inHouseList} element={<InHouseListPage />} />
            <Route path={routes.roomAllocation} element={<RoomAllocationPage />} />
            <Route path={routes.roomAllocationGroup} element={<GroupRoomAllocationPage />} />
            <Route path={routes.roomAllocationDetails} element={<RoomAllocationDetailsPage />} />
            <Route path={routes.salesRevenue.dashboard} element={<SalesRevenueDashboardPage />} />
            <Route path={routes.salesRevenue.rateCalendar} element={<RateCalendarPage />} />
            <Route path={routes.salesRevenue.roomTypes} element={<RoomTypesPage />} />
            <Route path={routes.salesRevenue.pricing} element={<PricingPage />} />
            <Route path={routes.salesRevenue.corporateAccount} element={<CorporateAccountPage />} />
            <Route path={routes.salesRevenue.corporateContractDetails} element={<CorporateContractDetailsPage />} />
            <Route path={routes.salesRevenue.groupContracts} element={<GroupContractsPage />} />
            <Route path={routes.salesRevenue.productionReport} element={<ProductionReportPage />} />
            <Route path={routes.salesRevenue.discounts} element={<DiscountsPage />} />

            {/* Policies Module */}
            <Route path={routes.policies.corporateCancellation} element={<CorporateCancellationPoliciesPage />} />
            <Route path={routes.policies.earlyCheckout} element={<EarlyCheckoutPoliciesPage />} />
            <Route path={routes.policies.roomChange} element={<RoomChangePoliciesPage />} />
            <Route path={routes.policies.lateCheckout} element={<LateCheckoutPoliciesPage />} />
            <Route path={routes.policies.extendStay} element={<ExtendStayPoliciesPage />} />
          </Route>

          <Route element={<MaintenanceLayout />}>
            <Route path={routes.maintenance.root} element={<Navigate to={routes.maintenance.dashboard} replace />} />
            {maintenanceAliases.map(({ from, to }) => (
              from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            {alternateRoutes.maintenance.requests === routes.maintenance.requests ? null : (
              <Route path={`${alternateRoutes.maintenance.requests}/:id`} element={<MaintenanceRequestDetailsPage />} />
            )}
            <Route path={routes.maintenance.dashboard} element={<MaintenanceDashboardPage />} />
            <Route path={routes.maintenance.requests} element={<MaintenancePage />} />
            <Route path={`${routes.maintenance.requests}/:id`} element={<MaintenanceRequestDetailsPage />} />
            <Route path={routes.maintenance.preventive} element={<PreventiveMaintenancePageContent />} />
            <Route path={routes.maintenance.newRequest} element={<NewMaintenanceRequestPage />} />
            <Route path={routes.maintenance.workOrders} element={<WorkOrderDashboardPage />} />
            <Route path={routes.maintenance.inventory} element={<MaintenanceInventoryPage />} />
            <Route path={routes.maintenance.purchases} element={<MaintenancePurchasesPage />} />
            <Route path={routes.maintenance.categories} element={<AssetCategoriesPage />} />
            <Route path={routes.maintenance.assets} element={<AssetsEquipmentPage />} />
            <Route path={routes.maintenance.notifications} element={<NotificationsPage />} />
          </Route>

          <Route element={<LaundryLayout />}>
            <Route path={routes.laundry.root} element={<Navigate to={routes.laundry.overview} replace />} />
            {laundryAliases.map(({ from, to }) => (
              from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path={routes.laundry.overview} element={<LaundryOverviewPage />} />
            <Route path={routes.laundry.roomRequests} element={<RoomRequestsPage />} />
            <Route path={routes.laundry.inventory} element={<InventoryLaundryPage />} />
            <Route path={routes.laundry.purchases} element={<LaundryPurchasesPage />} />
            <Route path={routes.laundry.settings} element={<SettingsLaundryPage />} />
          </Route>

          <Route element={<HousekeepingLayout />}>
            <Route path={routes.hk.root} element={<Navigate to={routes.hk.dashboard} replace />} />
            {hkAliases.map(({ from, to }) => (
              from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path={routes.hk.dashboard} element={<DashboardHKPage />} />
            <Route path={routes.hk.roomStatus} element={<RoomStatusHKPage />} />
            <Route path={routes.hk.cleaningTasks} element={<CleaningTasksHKPage />} />
            <Route path={routes.hk.guestRequests} element={<GuestRequestsHKPage />} />
            <Route path={routes.hk.foundsAndLost} element={<FoundsAndLostHKPage />} />
            <Route path={routes.hk.inventory} element={<InventoryHKPage />} />
            <Route path={routes.hk.purchases} element={<PurchasesHKPage />} />
            <Route path={routes.hk.settings} element={<SettingsHKPage />} />
            <Route path={routes.hk.reports} element={<HousekeepingReportsPage />} />
          </Route>

          <Route element={<HRMLayout />}>
            <Route path={routes.hrm.root} element={<Navigate to={routes.hrm.dashboard} replace />} />
            {hrmAliases.map(({ from, to }) => (
              from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path={routes.hrm.dashboard} element={<DashboardHRMPage />} />
            <Route path={routes.hrm.employees} element={<EmployeesHRMPage />} />
            <Route path={routes.hrm.shiftManagement} element={<ShiftManagementHRMPage />} />
            <Route path={routes.hrm.attendance} element={<AttendanceHRMPage />} />
            <Route path={routes.hrm.leaveManagement} element={<LeaveManagementHRMPage />} />
            <Route path={routes.hrm.salaryIncrements} element={<SalaryIncrementsHRMPage />} />
            <Route path={routes.hrm.payroll} element={<PayrollHRMPage />} />
            <Route path={routes.hrm.setting.root} element={<SettingHRMPage />}>
              <Route index element={<Navigate to={routes.hrm.setting.departments} replace />} />
              <Route path={routes.hrm.setting.departments} element={<DepartmentsTab />} />
              <Route path={routes.hrm.setting.shifts} element={<ShiftsTab />} />
              <Route path={routes.hrm.setting.positions} element={<PositionsTab />} />
            </Route>
          </Route>

          <Route element={<NightAuditLayout />}>
            <Route path={routes.nightAudit.root} element={<Navigate to={routes.nightAudit.dashboard} replace />} />
            {nightAuditAliases.map(({ from, to }) => (
              from === to ? null : <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path={routes.nightAudit.dashboard} element={<NightAuditDashboardPage />} />
            <Route path={routes.nightAudit.reports} element={<NightAuditReportsPage />} />
            <Route path={routes.nightAudit.cashierReconciliation} element={<CashierReconciliationPage />} />
            <Route path={routes.nightAudit.exceptions} element={<PreAuditExceptionsPage />} />
            <Route path={routes.nightAudit.noShows} element={<NoShowsAuditPage />} />
            <Route path={routes.nightAudit.corporateAllotments} element={<CorporateAllotmentsAuditPage />} />
            <Route path={routes.nightAudit.trialBalance} element={<TrialBalanceAuditPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
