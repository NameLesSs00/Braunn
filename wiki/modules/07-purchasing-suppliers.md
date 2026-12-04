# Module 07: Purchasing & Supplier Finance

## 1. Overview & Business Purpose
The **Purchasing & Supplier Finance** module is the central procurement and warehouse transfer hub for the property. It manages Suppliers (mapped across departments: Housekeeping, Maintenance, Laundry, Restaurant), Supplier Purchase Orders, Invoice Payments (`Cash`, `Advance`, and `Mixed`), Supplier Advances, Installment Plans & Scheduled Payments, Supplier Financial Transactions, and Main Inventory Stock & Department Transfers (fulfilling departmental requisitions and restaurant material requests).

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/purchase/dashboard`, `/purchase/suppliers`, `/purchase/supplier-purchases`, `/purchase/advances`, `/purchase/installments`, `/purchase/transactions`, `/purchase/transfers` (German: `/einkauf/*`) |
| **Pages** | [PurchaseDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/dashboard/PurchaseDashboardPage.tsx), [SuppliersPurchasePage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/suppliers/SuppliersPurchasePage.tsx), [SupplierPurchasesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/supplierPurchases/SupplierPurchasesPage.tsx), [PurchasingAdvancesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/advances/PurchasingAdvancesPage.tsx), [PurchasingInstallmentsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/installments/PurchasingInstallmentsPage.tsx), [PurchasingTransactionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/transactions/PurchasingTransactionsPage.tsx), [PurchasingTransfersPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/PurchasePages/transfers/PurchasingTransfersPage.tsx) |
| **Drawers, Modals & Localization** | `AddSupplierModal.tsx`, `EditSupplierModal.tsx`, `SupplierDetailsModal.tsx`, `CreatePurchaseOrderDrawer.tsx`, `PurchaseDetailsDrawer.tsx`, `ReceiveOrderModal.tsx`, `PayPurchaseInvoiceDrawer.tsx`, `CreatePurchasingAdvanceDrawer.tsx`, `AdvanceDetailsDrawer.tsx`, `InstallmentPlanDetailsDrawer.tsx`, `PayInstallmentModal.tsx`, `InstallmentPaymentHistoryModal.tsx`, `CreateTransferModal.tsx`, `TransferDetailsDrawer.tsx`, `InventoryItemDetailsDrawer.tsx`, `DepartmentRequestsTable.tsx`, `MainInventoryStockTable.tsx`; `components/PurchaseTranslationBoundary.tsx`; `locales/de.ts` |
| **Redux Slices** | `suppliersSlice.ts`, `supplierPurchasesSlice.ts`, `purchasingAdvancesSlice.ts`, `purchasingPaymentsSlice.ts`, `purchasingInstallmentsSlice.ts`, `supplierFinanceSlice.ts`, `inventoryTransfersSlice.ts` |
| **API Modules** | `app/src/shared/Purchaseshared/api/*`: [suppliersApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/suppliersApi.ts), [supplierPurchasesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/supplierPurchasesApi.ts), [purchasingAdvancesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/purchasingAdvancesApi.ts), [purchasingPaymentsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/purchasingPaymentsApi.ts), [purchasingInstallmentsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/purchasingInstallmentsApi.ts), [supplierFinanceApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/supplierFinanceApi.ts), [inventoryTransfersApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Purchaseshared/api/inventoryTransfersApi.ts) |
| **Models & Specs** | `app/src/models/Purchasemodels/*`: `Supplier.ts`, `SupplierPurchase.ts`, `PurchasingAdvance.ts`, `PurchasingPayment.ts`, `PurchasingInstallment.ts`, `SupplierFinance.ts`, `InventoryTransfer.ts`, plus `prompts/SuppliersPurcheasing.md`, `prompts/PurchasingSupplierPurchases.md`, `prompts/PurchasingAdvances.md`, `prompts/paymentInPurchasing.md`, `prompts/supplier-finance.md`, `prompts/PurchasingMainInventory.md` |

---

## 3. Data Models & Key Interfaces

- **Suppliers (`models/Purchasemodels/Supplier.ts`)**:
  - `Supplier`, `PurchasingDepartment`, `CreateSupplierDto`, `UpdateSupplierDto`, `UpdateSupplierDepartmentsDto`.
- **Supplier Purchases (`models/Purchasemodels/SupplierPurchase.ts`)**:
  - `SupplierPurchaseListItem`, `SupplierPurchaseDetails`, `SupplierPurchaseItemDetail`, `PurchasingDepartmentType`, `PurchaseStatus`, `PurchasePaymentStatus`.
- **Advances, Payments & Installments**:
  - `PurchasingAdvance`, `PurchasingAdvanceStatus` (`PurchasingAdvance.ts`)
  - `PaymentMode`, `CashPaymentDto`, `AdvancePaymentDto`, `MixedPaymentDto` (`PurchasingPayment.ts`)
  - `PurchasingInstallmentListItem`, `InstallmentPlanDetails`, `InstallmentScheduleItem`, `CreateInstallmentPlanDto`, `PayInstallmentDto` (`PurchasingInstallment.ts`)
  - `FinanceTransactionListItem`, `PurchasePaymentSummary`, `InstallmentWithPayments` (`SupplierFinance.ts`)
- **Inventory & Transfers (`models/Purchasemodels/InventoryTransfer.ts`)**:
  - `InventoryTransfer`, `InventoryTransferItem`, `TransferStatus`, `DepartmentType`, `UnifiedDepartmentRequest`, `PurchasingInventoryItem`, `PurchasingInventoryDetail`, `InventoryTransaction`.

---

## 4. API Endpoints & Service Functions

- **Suppliers (`suppliersApi.ts`)**:
  - `getSuppliers`, `getSupplierById`, `getSuppliersByDepartment`, `createSupplier`, `updateSupplier`, `updateSupplierDepartments`, `deleteSupplier`.
- **Supplier Purchases (`supplierPurchasesApi.ts`)**:
  - `getSupplierPurchases`, `getSupplierPurchaseById`, `getSupplierPurchaseDetails`, `createSupplierPurchase`, `updateSupplierPurchase`, `deleteSupplierPurchase`, `receiveSupplierPurchase`.
- **Payments, Advances, Installments & Finance**:
  - `purchasingPaymentsApi.ts`: `payCash`, `payAdvance`, `payMixed`.
  - `purchasingAdvancesApi.ts`: `getAdvances`, `getAdvanceById`, `createAdvance`, `updateAdvance`, `cancelAdvance`, `deleteAdvance`.
  - `purchasingInstallmentsApi.ts`: `createPlan`, `payInstallment`, `getPlanById`, `getInstallments`.
  - `supplierFinanceApi.ts`: `getInstallmentWithPayments`, `getPurchasePaymentSummary`, `getTransactions`.
- **Main Inventory & Transfers (`inventoryTransfersApi.ts`)**:
  - `getMainInventory`, `getMainInventoryItemById`, `getPurchasingInventory`, `getTransfers`, `getTransferById`, `createRestaurantTransfer` (`purchasing/inventory/restaurant-transfer`), `createAdHocTransfer` (`purchasing/inventory/transfer`), `confirmTransfer`, `cancelTransfer`, `getRestaurantMaterialRequests`, `getRestaurantInventory`, `updateDepartmentRequisitionStatus`.

---

## 5. Recent Changes
- **[2026-12-04]**: Added German copy for remaining purchasing labels and placeholders, including stock movement, supplier advances, installment prompts, transfer feedback, and purchasing dashboard summaries.
- **[2026-12-04]**: Expanded German purchasing copy for supplier workflows, inventory transfers, invoice payments, installment plans, advances, audit feedback, and stock-ledger actions.
- **[2026-12-04]**: Expanded German localization for supplier purchasing and central inventory operations: supplier validation, purchase orders and receiving, advances, invoice payments, installment plans, financial audit logs, and transfers from central storage to departments. UI text is localized for hotel operations while identifiers, codes, and sample values remain unchanged.

### [2026-12-04] German purchasing localization

- Added the `purchase` German i18n namespace and a `PurchaseTranslationBoundary` around `PurchaseLayout`.
- Localized the navigation plus the supplier, order, advance, payment, installment, and inventory-transfer workflows for hotel PMS employees, without changing business logic or backend values.
