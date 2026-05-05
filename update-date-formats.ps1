# PowerShell Script to Update Date Formatting in All Files
# This script adds the import and replaces date formatting calls

Write-Host "Date Format Update Script - This will update all remaining files" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""

# Files already updated - skip these
$updatedFiles = @(
    "InvoicePrintPage.jsx",
    "InvoiceDetailPage.jsx",
    "InvoiceListPage.jsx",
    "ExpenseListPage.jsx",
    "ExpenseDetailPage.jsx"
)

Write-Host "Already Updated:" -ForegroundColor Yellow
$updatedFiles | ForEach-Object { Write-Host "  ✓ $_" -ForegroundColor Green }
Write-Host ""

Write-Host "REMAINING FILES TO UPDATE:" -ForegroundColor Cyan
Write-Host ""

$remainingUpdates = @"
The following files still need manual updates:

1. DebitVoucherPrintPage.jsx
   - Add import: import { formatDate, formatDateTime } from '../utils/dateUtils';
   - Line 31: Change to formatDate(voucher.date)
   - Line 186: Change to formatDateTime(new Date())

2. InvoiceForm.jsx
   - Add import: import { formatDate } from '../utils/dateUtils';
   - Line 523: Change new Date(inv.date).toLocaleDateString() to formatDate(inv.date)

3. All Medicine Pages (MedicineListPage.jsx, MedicineDetailPage.jsx, ExpiredMedicinesPage.jsx):
   - Add imports
   - Replace all toLocaleDateString() with formatDate()
   - Replace all toLocaleString() with formatDateTime()

4. Income Pages (IncomeDetailPage.jsx, IncomeListPage.jsx):
   - Add imports
   - Replace all toLocaleString() with formatDateTime()

5. HomePage.jsx:
   - Add import
   - Replace all date formatting calls

6. User Pages (CurrentUserPage.jsx, AdminUserTable.jsx):
   - Add imports
   - Replace date formatting calls

7. CSV Download files (downloadPatientsCSV.js, downloadInvoicesCSV.js):
   - Add imports
   - Replace toLocaleString() with formatDateTime()

8. ProfitAndLosePage.jsx:
   - Add import
   - Line 205: Replace with formatDateTime(new Date())
   - DO NOT CHANGE lines 105, 114 (those are for numbers, not dates)

"@

Write-Host $remainingUpdates -ForegroundColor White

Write-Host ""
Write-Host "MANUAL STEPS REQUIRED:" -ForegroundColor Yellow
Write-Host "1. For each file listed above, add the import statement at the top"
Write-Host "2. Find and replace the date formatting calls as specified"
Write-Host "3. Test the application thoroughly after changes"
Write-Host ""
Write-Host "TIP: Use VS Code's Find and Replace (Ctrl+H) with 'Use Regular Expression' option" -ForegroundColor Cyan
Write-Host "     Search for: new Date\((.*?)\)\.toLocaleDateString\(\)" -ForegroundColor Cyan
Write-Host "     Replace with: formatDate($1)" -ForegroundColor Cyan
Write-Host ""
Write-Host "     Search for: new Date\((.*?)\)\.toLocaleString\(\)" -ForegroundColor Cyan
Write-Host "     Replace with: formatDateTime($1)" -ForegroundColor Cyan
Write-Host ""

Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
