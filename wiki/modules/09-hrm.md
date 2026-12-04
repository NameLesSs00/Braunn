# Module 09: Human Resources Management (HRM)

## 1. Overview & Business Purpose
The **Human Resources Management (HRM)** module oversees hotel workforce operations: HR Dashboard & Biometric/Attendance overview, Employee profiles (documents, attendance, payroll history, salary history, image upload), Organizational Settings (Departments, Positions, Shifts), Weekly Shift Scheduling & Shift Assignments, Attendance tracking, Leave Management & Leave Balances, Salary Increments, Employee Bonuses & Deductions, Terminations, and Payroll Generation, Review, Snapshots & Batch Processing.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/HRM/Dashboard`, `/HRM/Employees`, `/HRM/ShiftManagement`, `/HRM/Attendance`, `/HRM/LeaveManagement`, `/HRM/SalaryIncrements`, `/HRM/Payroll`, `/HRM/Setting/Departments`, `/HRM/Setting/Shifts`, `/HRM/Setting/Positions` (German: `/personalwesen/*`) |
| **Layout** | `app/src/widgets/layout/HRMLayout/HRMLayout.tsx` |
| **Pages** | [DashboardHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/dashboard/DashboardHRMPage.tsx), [EmployeesHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/employees/EmployeesHRMPage.tsx), [ShiftManagementHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/shiftManagement/ShiftManagementHRMPage.tsx), [AttendanceHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/attendance/AttendanceHRMPage.tsx), [LeaveManagementHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/leaveManagement/LeaveManagementHRMPage.tsx), [SalaryIncrementsHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/salaryIncrements/SalaryIncrementsHRMPage.tsx), [PayrollHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/payroll/PayrollHRMPage.tsx), [SettingHRMPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HRMPages/setting/SettingHRMPage.tsx) (`DepartmentsTab.tsx`, `ShiftsTab.tsx`, `PositionsTab.tsx`) |
| **Key Components & Modals** | `AddEmployeeForm.tsx`, `EditEmployeeForm.tsx`, `EmployeeDetailsView.tsx`, `AddBonusModal.tsx`, `AddDeductionModal.tsx`, `InitiateTerminationModal.tsx`, `TerminationDetailsModal.tsx`, `ShiftCalendar.tsx`, `AssignEmployeePopup.tsx`, `ShiftTransferPopup.tsx`, `NewLeaveRequestPopup.tsx`, `ExtendLeavePopup.tsx`, `AddIncrementModal.tsx`, `ApproveIncrementModal.tsx`, `PayrollDashboardTab.tsx`, `ReviewPayrollTab.tsx`, `RunPayrollTab.tsx`, `PayrollHistoryTab.tsx`, `EmployeePayrollDetailsPopup.tsx`, `PayrollProcessingDetailsModal.tsx` |
| **Redux Slices** | `departmentsSlice.ts`, `positionsSlice.ts`, `hrShiftsSlice.ts`, `shiftAssignmentsSlice.ts`, `hrEmployeesSlice.ts`, `bonusesSlice.ts`, `deductionsSlice.ts`, `hrLeavesSlice.ts`, `hrPayrollSlice.ts`, `hrTerminationsSlice.ts`, `hrManagementSlice.ts` |
| **API Modules** | `app/src/shared/HRMshared/api/*`: [departmentsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/departmentsApi.ts), [positionsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/positionsApi.ts), [shiftsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/shiftsApi.ts), [shiftAssignmentsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/shiftAssignmentsApi.ts), [hrEmployeesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/hrEmployeesApi.ts), [hrManagementApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/hrManagementApi.ts), [leavesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/leavesApi.ts), [bonusesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/bonusesApi.ts), [deductionsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/deductionsApi.ts), [terminationsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/terminationsApi.ts), [payrollApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/payrollApi.ts), [payrollProcessingApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HRMshared/api/payrollProcessingApi.ts) |
| **Models** | `app/src/models/HRMmodels/*`: `Department.ts`, `Position.ts`, `Shift.ts`, `ShiftAssignments.ts`, `HREmployee.ts`, `HRManagementOverview.ts`, `Leave.ts`, `BonusesAndDeductions.ts`, `Termination.ts`, `Payroll.ts` |

---

## 3. Data Models & Key Interfaces

- **Organization (`Department.ts`, `Position.ts`, `Shift.ts`, `ShiftAssignments.ts`)**:
  - `DepartmentReadDto`, `PositionReadDto`, `ShiftReadDto`, `ShiftAssignmentReadDto`.
- **Employees (`models/HRMmodels/HREmployee.ts`)**:
  - `HREmployeeReadDto`, `HREmployeeCreateDto`, `HREmployeeUpdateDto`, `SalaryUpdateDto`, `EmployeeGender`, `EmployeeRole`.
- **Leaves, Bonuses, Deductions & Terminations**:
  - `LeaveReadDto`, `LeaveBalanceReadDto`, `LeaveType`, `LeaveStatus` (`Leave.ts`)
  - `BonusDeductionReadDto`, `BonusDeductionCreateDto` (`BonusesAndDeductions.ts`)
  - `TerminationReadDto`, `TerminationCreateDto` (`Termination.ts`)
- **Payroll (`models/HRMmodels/Payroll.ts`)**:
  - `HRPayrollReadDto`, `HRPayrollSnapshotReadDto`, `PayrollGenerateDto`, `PayrollStatus`, `PaymentMethod`, `PayrollProcessRequestDto`, `PayrollProcessingReadDto`, `PayrollProcessingBatchReadDto`.

---

## 4. API Endpoints & Service Functions

- **Departments, Positions & Shifts**:
  - `departmentsApi.ts` (`basePath: 'hr/HRDepartments'`): `getDepartments`, `createDepartment`, `getDepartmentById`, `updateDepartment`, `deleteDepartment`.
  - `positionsApi.ts`: `fetchPositions`, `fetchPositionById`, `createPosition`, `updatePosition`, `deletePosition`.
  - `shiftsApi.ts` (`basePath: 'hr/HRShifts'`): `getShifts`, `createShift`, `getShiftById`, `updateShift`, `deleteShift`.
  - `shiftAssignmentsApi.ts` (`basePath: '/hr/HRShifts'`): `getShiftAssignments`, `assignShift`, `updateShiftAssignment`, `deleteShiftAssignment`.
- **Employees & Overview**:
  - `hrEmployeesApi.ts`: `fetchEmployees`, `fetchEmployeeById`, `createEmployee`, `updateEmployee`, `deleteEmployee`, `updateEmployeeSalary`, `uploadEmployeeImage`, `fetchEmployeeSalaryHistory`.
  - `hrManagementApi.ts`: `fetchOverviewHRM`, `fetchShiftManagementOverview`.
- **Leaves, Bonuses, Deductions & Terminations**:
  - `leavesApi.ts` (`basePath: 'hr/HRManagement/leaves'`): `getLeaves`, `createLeave`, `updateLeaveStatus`, `deleteLeave`, `getLeaveBalances`.
  - `bonusesApi.ts` (`basePath: 'hr/HRManagement/bonuses'`) & `deductionsApi.ts` (`basePath: 'hr/HRManagement/deductions'`): `get*`, `create*`, `update*`, `delete*`.
  - `terminationsApi.ts`: `createTermination`, `getTerminations`, `deleteTermination`.
- **Payroll & Processing (`payrollApi.ts` & `payrollProcessingApi.ts`)**:
  - `generatePayroll`, `reviewPayroll`, `getPayrolls`, `getPayrollSnapshots`, `getPayrollSnapshotById`.
  - `processPayrolls`, `getProcessingRecords`, `getProcessingById`, `getProcessingByPayrollId`, `getProcessingBatch`.

---

## 5. Recent Changes
- **[2026-12-04]**: Expanded German HRM copy for employee data, payroll and attendance review, departments, shifts, and selected-employee feedback. Names and technical fields remain source values.

- **[2026-12-04]**: Completed remaining German HRM UI fragments for attendance, payroll completion wording, employee list pagination, and address input guidance. Example employee names and sample data remain unchanged.

- **[2026-12-04]**: Expanded German HRM copy for employee validation, shift assignment and transfer, leave balances, payroll review and processing, payment-history details, salary changes, bonuses, and terminations. Consolidated duplicate HRM locale keys found by linting; behavior and API values are unchanged.
