# Product Requirements Document (PRD)
## DELTA Hospital Management System (HMS)

**Document Version:** 2.2
**Document Date:** 23 April 2026
**Document Owner:** Afif Ahmed
**Audience:** Hospital Administration, Clinical Staff, Project Sponsor (Non-Technical)
**Status:** Approved for Build

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Goals](#2-product-vision--goals)
3. [Target Users & Personas](#3-target-users--personas)
4. [Scope of the Product](#4-scope-of-the-product)
5. [System Overview](#5-system-overview)
6. [Module Index](#6-module-index)
7. [Detailed Module Specifications](#7-detailed-module-specifications)
    - 7.1 [Authentication & Access Module](#71-authentication--access-module)
    - 7.2 [User & Staff Management Module](#72-user--staff-management-module)
    - 7.3 [Hospital Profile & Settings Module](#73-hospital-profile--settings-module)
    - 7.4 [Patient Management Module](#74-patient-management-module)
    - 7.5 [Doctor Management Module](#75-doctor-management-module)
    - 7.6 [Appointment Management Module](#76-appointment-management-module)
    - 7.7 [Lab Test Management Module](#77-lab-test-management-module)
    - 7.8 [Medicine & Pharmacy Inventory Module](#78-medicine--pharmacy-inventory-module)
    - 7.9 [Billing & Invoice Management Module](#79-billing--invoice-management-module)
    - 7.10 [Payment & Receipt Management Module](#710-payment--receipt-management-module)
    - 7.11 [Expense & Debit Voucher Module](#711-expense--debit-voucher-module)
    - 7.12 [Income Tracking Module](#712-income-tracking-module)
    - 7.13 [Accounting & Financial Summary Module](#713-accounting--financial-summary-module)
    - 7.14 [Reports & Analytics Module](#714-reports--analytics-module)
    - 7.15 [Dashboard Module](#715-dashboard-module)
    - 7.16 [Notifications & Alerts Module](#716-notifications--alerts-module)
    - 7.17 [Audit Log & Activity History Module](#717-audit-log--activity-history-module)
    - 7.18 [Backup & Restore Module](#718-backup--restore-module)
    - 7.19 [Print & Document Center Module](#719-print--document-center-module)
    - 7.20 [Category & Item Management Module](#720-category--item-management-module)
8. [Cross-Cutting Requirements](#8-cross-cutting-requirements)
9. [Roles & Permission Matrix](#9-roles--permission-matrix)
10. [User Experience Principles](#10-user-experience-principles)
11. [Standard Action Vocabulary & UI Consistency](#11-standard-action-vocabulary--ui-consistency)
12. [Scheduled & Background Tasks](#12-scheduled--background-tasks)
13. [Deployment Architecture (Single-Hospital, Multi-User LAN)](#13-deployment-architecture-single-hospital-multi-user-lan)
14. [Reusability for New Clients (Tenant Reconfiguration)](#14-reusability-for-new-clients-tenant-reconfiguration)
15. [Modules Removed or Consolidated](#15-modules-removed-or-consolidated)
16. [Cloud Control, Licensing, Offline Support, and Multi-Tenant Architecture](#16-cloud-control-licensing-offline-support-and-multi-tenant-architecture)
17. [Future Enhancements (Out of Scope)](#17-future-enhancements-out-of-scope)

---

## 1. Executive Summary

The DELTA Hospital Management System (HMS) is a **single-codebase, multi-user hospital application** designed for **small clinics and community hospitals (one hospital, no branches)** to manage their day-to-day clinical, administrative, and financial operations from a single, easy-to-use interface.

The product is built **once** and is reusable for any hospital — when a new client is onboarded, no new application is developed. Only a small set of **dynamic configuration elements** (hospital name, logo, address, contact, invoice/voucher prefixes, currency, tax, categories, and so on) is changed and the same product is ready to run for the new client. See Section 14 for the full tenant-reconfiguration checklist.

The previous version of the product was an early experimental build that proved the workflow but lacked structure, polish, and the reliability needed for daily clinical use. This document defines a **rebuilt, production-ready edition** that retains the proven modules and elevates them to industry standards in usability, data integrity, security, and reporting.

The reimagined product helps the hospital:

- Register and serve patients quickly at the front desk
- Generate accurate, professional invoices and payment receipts (auto-numbered, with QR code)
- Track medicines, expiry, and stock movements with a user-configurable expiry-warning window
- Record income and expenses with full audit trail and user-defined categories
- Produce financial and operational reports for owners and accountants
- Operate across the **hospital LAN** with multiple users working simultaneously — the **admin computer acts as the server** (holds the data), and other staff computers run a lightweight frontend (Electron app or browser) that connects to the admin computer over the local network or via port-forwarding. Full deployment details are in Section 13.

---

## 2. Product Vision & Goals

### 2.1 Vision Statement
> "A reliable, polished, and pleasant-to-use hospital management system for small healthcare practices — strong enough to run the business, simple enough that any staff member can use it on day one."

### 2.2 Primary Goals

| # | Goal | Description |
|---|------|-------------|
| G1 | Operational Efficiency | Reduce time spent on patient registration, billing, and record-keeping by at least 50% compared to manual processes. |
| G2 | Financial Transparency | Provide owners with up-to-date, accurate views of income, expenses, and profitability. |
| G3 | Data Safety | Ensure patient and financial records are never lost, even if the computer fails, through automated backups. |
| G4 | Clinical Continuity | Maintain a complete, searchable history for every patient's visits, prescriptions, lab tests, and bills. |
| G5 | Easy Adoption | Design the interface so a non-technical receptionist can be productive within one hour of training. |

### 2.3 Success Metrics

- Patient registration completed in under 60 seconds
- Invoice generation completed in under 90 seconds
- Daily backup runs successfully on at least 99% of operating days
- Zero unrecoverable data-loss incidents over the first year
- Staff training time of one hour or less per role

---

## 3. Target Users & Personas

| Persona | Role | Primary Activities |
|---------|------|--------------------|
| **Dr. Irshad (Owner / Chief Doctor)** | Administrator | Reviews finances, approves staff, monitors hospital health |
| **Front-Desk Receptionist** | Receptionist / Cashier | Registers patients, books appointments, takes payments, prints receipts |
| **Pharmacist** | Pharmacy Staff | Manages medicine stock, dispenses on prescription, monitors expiry |
| **Lab Technician** | Lab Staff | Records lab tests requested and updates test results |
| **Accountant** | Finance Staff | Records expenses, reconciles invoices, exports financial reports |
| **Nurse / Ward Staff** | Clinical Support | Updates admission/discharge status, records vitals |

---

## 4. Scope of the Product

### 4.1 In Scope
- Patient registration, history, and visit tracking
- Doctor and staff management
- Appointment booking and queueing
- Outpatient and inpatient billing
- Payment collection and partial-payment tracking
- Pharmacy inventory and expiry monitoring
- Lab test catalog and result recording
- Expense management with debit vouchers
- Income tracking and basic accounting
- Profit & loss and operational reports
- Multi-user access with role-based permissions
- Local offline operation with backup and restore

### 4.2 Out of Scope (for this release)
- Insurance / TPA integrations
- E-prescription with drug-interaction checks
- Telemedicine / video consultations
- Patient mobile app
- Multi-branch / chain hospital management
- Public-facing patient portal

---

## 5. System Overview

The system is a single application — installed **once on the admin computer** (which also acts as the local server and data store) and accessed from other staff computers over the hospital's LAN (or via port-forwarding from outside the LAN where allowed). Every user opens a secure login screen and sees an organized sidebar menu with access to the modules their role permits.

- **Admin computer (server + full app):** stores the database, runs the backend services, and provides the full UI.
- **Other staff computers (frontend-only):** run either a lightweight Electron client or a modern web browser that points to the admin computer. They do not hold data locally.
- **One hospital, one database:** the product does not support multiple branches in a single deployment. Each hospital is its own independent installation with its own data.
- **Reusable product:** the same compiled product is shipped to any new hospital. Only the dynamic configuration (hospital identity, categories, numbering formats, currency, etc.) differs — see Section 14.

The product is built around four pillars:

1. **People** — Patients, doctors, and staff
2. **Care** — Appointments, lab tests, medicines, prescriptions
3. **Money** — Invoices, payments, expenses, accounting
4. **Insight** — Dashboards, reports, audit trail, alerts

All modules are interconnected: registering a patient, billing a service, dispensing a medicine, and recording the income happen as one smooth workflow rather than as disconnected steps.

---

## 6. Module Index

| # | Module | Purpose |
|---|--------|---------|
| 1 | Authentication & Access | Sign in, sign out, account recovery, security |
| 2 | User & Staff Management | Manage staff accounts and roles |
| 3 | Hospital Profile & Settings | Branding, taxes, currency, system preferences |
| 4 | Patient Management | Register and maintain patient records |
| 5 | Doctor Management | Doctor directory, schedules, consultation fees |
| 6 | Appointment Management | Book, reschedule, and queue appointments |
| 7 | Lab Test Management | Lab catalog, requests, and results |
| 8 | Medicine & Pharmacy Inventory | Stock, batches, expiry, dispensing |
| 9 | Billing & Invoice Management | Multi-item invoices for services and goods |
| 10 | Payment & Receipt Management | Full and partial payment tracking |
| 11 | Expense & Debit Voucher | Recurring and one-off expense recording |
| 12 | Income Tracking | Granular income line items |
| 13 | Accounting & Financial Summary | Daily/monthly closes and ledger view |
| 14 | Reports & Analytics | Operational and financial reports |
| 15 | Dashboard | At-a-glance overview for owner and staff |
| 16 | Notifications & Alerts | Stock, expiry, dues, and system alerts |
| 17 | Audit Log & Activity History | Who did what and when |
| 18 | Backup & Restore | Protect against data loss |
| 19 | Print & Document Center | Invoices, vouchers, reports, prescriptions |
| 20 | Category & Item Management | User-defined categories and items for billing and vouchers, with discount rules |

---

## 7. Detailed Module Specifications

---

### 7.1 Authentication & Access Module

#### Feature Overview
Secure entry point that controls who is allowed to use the system and what each person can see or do.

#### Detailed Feature Breakdown

1. **🔑 Sign In**
    - Login with email and password (email is the single sign-in identifier)
    - "Remember me on this device" option
    - Show / hide password toggle
    - Friendly, specific error messages for wrong credentials, locked accounts, or unverified emails

2. **🔓 Sign Out**
    - One-click secure sign out from the menu
    - Automatic sign-out after a configurable idle period

3. **👤 Account Setup (One-Time, by Admin)**
    - The first administrator account is created during installation
    - All other staff accounts are created by an administrator from inside the app (no public sign-up)

4. **🔄 Password Management**
    - Change password from the user profile
    - Forgot password — reset via verification code sent to the registered **email**
    - Strong password policy (minimum length, mix of characters)
    - Force password change on first login for new staff

5. **🛡️ Account Security**
    - Temporary account lock after multiple failed sign-in attempts
    - Notification **email** when the password is changed or reset
    - Optional two-factor verification using email-OTP for admin users

6. **🔍 Session Management**
    - Single active session per user on each computer
    - Automatic session expiry after the configured period
    - Manual "Sign out from all devices" option

7. **🚪 Email Verification**
    - All verification codes are sent through **email only** (mobile/SMS verification is not used)
    - New accounts must be verified via email-OTP before they can sign in
    - Resend OTP option with cooldown timer
    - Configurable OTP expiry (admin can change in Hospital Settings)

#### User Interactions
- Receptionist arrives in the morning, signs in once, works the entire shift, and signs out.
- A staff member who forgets their password requests a reset, receives an OTP **by email**, and chooses a new password without involving the administrator.
- An administrator can revoke a leaving employee's access in seconds.

#### Key Functionalities
- Strong password storage (hashed, never readable)
- Centralized identity for all modules
- Role tag attached to every action for traceability

---

### 7.2 User & Staff Management Module

#### Feature Overview
A control center for the administrator to onboard, manage, and offboard hospital staff.

#### Detailed Feature Breakdown

1. **👥 Staff Directory**
    - Searchable list of all users
    - Filters by role, status (active/inactive), and date joined
    - At-a-glance view: name, role, contact, last login

2. **➕ Create Staff Account**
    - Capture name, **email (mandatory — used for sign-in and verification codes)**, phone, gender, role, and starting password
    - Optional employee ID, department, and joining date
    - Welcome **email** with login instructions and the email-OTP for first-time verification

3. **✏️ Update Staff**
    - Edit personal details, role, and contact information
    - Upload or replace profile photo

4. **🔒 Activate / Deactivate**
    - Block a staff member without deleting their history
    - Reactivate when the staff returns

5. **🗑️ Delete Staff (with safeguards)**
    - Cannot delete the only remaining administrator
    - Soft-delete option to preserve audit trail

6. **🎭 Role Assignment**
    - Predefined roles: Administrator, Doctor, Receptionist, Pharmacist, Lab Technician, Accountant, Nurse
    - Multiple roles can be assigned to a single user when needed (e.g., Doctor + Admin)

7. **📊 Staff Activity Snapshot**
    - Last login, total sessions, recent actions
    - Quick link to the audit trail filtered for that user

#### User Interactions
- Owner adds a newly hired pharmacist; the pharmacist receives credentials and signs in within minutes.
- When a staff member is on long leave, the admin deactivates the account temporarily.

#### Key Functionalities
- Role-based access control across every module
- Safeguards against accidental lockout
- Clean separation of "user" (login identity) from "doctor" (clinical entity)

---

### 7.3 Hospital Profile & Settings Module

#### Feature Overview
A single place to configure the hospital's identity, financial preferences, and operational defaults so that every printed document and system behavior reflects the right information.

#### Detailed Feature Breakdown

1. **🏥 Hospital Profile**
    - Name, logo, address, phone, email, website
    - License or registration number
    - Tagline shown on printed documents

2. **💱 Currency & Localization**
    - Default currency (e.g., BDT — Taka)
    - Date format preferences
    - Language preference (English by default; future-ready for other languages)

3. **🧾 Invoice & Voucher Preferences**
    - Customizable invoice and voucher number **format** (prefix, year segment, padding) — e.g., `INV-2026-0001`, `DV-2026-0001`
    - Invoice and debit-voucher numbers are **always generated automatically by the backend** in strict sequence — they are never typed by the user
    - Default tax / VAT percentage if applicable
    - Footer notes printed on invoices (e.g., "Thank you for choosing us")
    - Terms and conditions printed on invoices
    - Standard developer footer line printed at the very bottom of every printable document (see Module 7.19) — **set once during first-time setup and then permanently locked**: it cannot be edited, updated, or deleted by anyone (including the admin) afterwards

4. **🛎️ Operational Defaults**
    - Working hours, weekly off days
    - Default appointment slot duration
    - Low-stock threshold for medicines
    - **Expiry-warning window for medicines and dated items** — fully user-editable at any time (e.g., change from 30 days → 60 days → 90 days as the hospital chooses). The change takes effect immediately for all existing and future stock; no reinstall required.
    - Doctor revisit-window (in days) used to apply revisit fee discounts (see Module 7.5)

5. **🔧 System Preferences**
    - Idle timeout duration
    - Backup frequency and location
    - Theme (Light / Dark / System)
    - Sound and notification preferences
    - Email-OTP expiry duration

6. **📂 Categories Configuration (Pointer)**
    - All invoice line categories, expense (debit voucher) categories, and item catalogs are defined and maintained inside the **Category & Item Management** module (see 7.20). The system ships **with no fixed/pre-defined categories** for invoices or debit vouchers — every category is created by the hospital itself.

#### User Interactions
- Owner uploads a logo and sees it instantly applied to all future invoices and reports.
- Accountant changes the low-stock threshold from 100 to 50 to reduce noise on the dashboard.
- Pharmacist changes the medicine expiry-warning window from 45 days to 90 days; the dashboard alert list updates instantly without a restart.

#### Key Functionalities
- Single source of truth for hospital identity
- Settings take effect immediately, without restart
- Sensible defaults so the system works out-of-the-box

---

### 7.4 Patient Management Module

#### Feature Overview
The clinical and demographic record-of-truth for everyone the hospital treats — from a one-time outpatient visit to long-term inpatients.

#### Detailed Feature Breakdown

1. **➕ Patient Registration**
    - Capture: name, age (or date of birth), gender, phone, email, address, emergency contact, blood group
    - Mark patient type: Outpatient, Inpatient, or Other
    - Capture admission date and discharge date for inpatients
    - Auto-generated unique Patient ID (e.g., `PAT-2026-0001`)
    - Optional ID proof (NID / passport) capture

2. **🔎 Patient Search & Lookup**
    - Live search by name, phone, or Patient ID
    - Filters: type, gender, admission status, registration date range
    - Recently registered and recently visited shortcuts

3. **📋 Patient Profile (360° View)**
    - Demographics & contact
    - Visit history with dates and reasons
    - Linked invoices and payment history
    - Linked lab tests and results
    - Linked prescriptions and dispensed medicines
    - Allergies, chronic conditions, and notes
    - Vitals snapshot (most recent: BP, pulse, temperature, weight)

4. **✏️ Update Patient**
    - Edit demographic and clinical fields
    - Track who edited the record and when

5. **🛏️ Admission & Discharge Workflow**
    - Convert outpatient to inpatient with admission date and bed/cabin assignment
    - Discharge workflow with discharge summary notes
    - Length-of-stay calculation

6. **🗑️ Delete / Archive Patient**
    - Soft-delete to preserve historical billing and audit
    - Hard-delete restricted to administrators with confirmation

7. **📤 Export Patients**
    - Export filtered list to CSV/Excel
    - Print patient summary or registration card

#### User Interactions
- A walk-in patient is registered in under a minute and immediately routed to the doctor's queue.
- The doctor opens the patient's profile and sees every previous visit, lab test, and prescription on one screen.
- An inpatient is admitted on Monday and discharged on Friday with the system computing the stay duration automatically.

#### Key Functionalities
- One unified patient record across every module
- Strong duplicate-detection on phone number with a "Did you mean…?" prompt
- Quick-action buttons: New Invoice, New Lab Test, New Appointment

---

### 7.5 Doctor Management Module

#### Feature Overview
A directory of doctors and consultants who serve at the hospital, including their fees, schedules, and specialties — used by appointment booking and billing.

#### Detailed Feature Breakdown

1. **👨‍⚕️ Doctor Directory**
    - List of all doctors with photo, name, specialty, contact
    - Search and filter by specialty or availability

2. **➕ Add Doctor**
    - Name, specialty, qualification, registration number, phone, email
    - Profile photo
    - Consultation fee (default and special rates)
    - Visiting / on-call / in-house status

3. **📅 Schedule & Availability**
    - Weekly schedule (days and time slots)
    - Mark unavailable dates (leave, conference)
    - Maximum patients per slot

4. **💰 Fee Structure & Discounts**
    - Default consultation fee
    - **Doctor consultation fee discount** — the user can give either a fixed-amount or a percentage discount on the consultation fee at the moment of billing, subject to a per-doctor maximum (configured here)
    - **Revisit benefit** — if a patient returns within a configurable number of days (the doctor revisit-window from Hospital Settings), the system automatically applies the revisit policy:
        - Option A: free follow-up
        - Option B: fixed reduced fee (e.g., 50% of consultation fee)
        - Option C: percentage discount on the standard consultation fee
    - The revisit policy is set per doctor (each doctor may have a different revisit-window and discount choice)
    - Special fees for procedures and packages

5. **✏️ Update / Deactivate Doctor**
    - Edit details and fees
    - Mark inactive when they leave

6. **📊 Doctor Performance Snapshot**
    - Total patients seen this month
    - Total fees generated
    - Most common diagnoses (when notes are recorded)

#### User Interactions
- Receptionist filters doctors by "Cardiology" and books the next available slot.
- Owner reviews each doctor's monthly contribution to revenue.
- A patient who saw Dr. X 5 days ago returns; the system flags it as a revisit and automatically reduces the consultation fee per the revisit policy, with no manual calculation by the receptionist.

#### Key Functionalities
- Doctor list feeds directly into appointment booking and billing
- Schedule prevents double-booking
- Fee defaults reduce manual entry on every invoice

---

### 7.6 Appointment Management Module

#### Feature Overview
A simple booking and queue system that tells reception, doctors, and patients who is being seen, when, and by whom.

#### Detailed Feature Breakdown

1. **📅 Book Appointment**
    - Select patient (existing or quick-register a new one)
    - Select doctor and available slot
    - Choose appointment type: First Visit, Follow-up, Procedure
    - Optional reason / chief complaint

2. **🗓️ Calendar View**
    - Day, week, and month views
    - Color-coded by doctor or status
    - Quick drag-and-drop rescheduling

3. **🔁 Reschedule & Cancel**
    - Reschedule with a single click
    - Cancel with a reason
    - Optional **email** notification to patient (when patient email is on file)

4. **🪑 Today's Queue**
    - Live queue board showing waiting, in-consultation, and completed
    - Token / serial number generation
    - Estimated wait time

5. **🔔 Reminders**
    - Same-day reminder to staff
    - Optional **email** reminder to patients (24 hours and 1 hour before)

6. **🔍 Appointment Search & History**
    - Search past and upcoming appointments by patient, doctor, or date
    - "No-show" tracking

7. **🧾 One-Click Invoice from Appointment**
    - When the doctor marks the appointment "Completed", the system pre-fills a consultation invoice

#### User Interactions
- Receptionist books a patient for tomorrow's 10:00 AM slot with Dr. X in seconds.
- The doctor sees today's queue on opening the app and clicks "Start" to begin a consultation.
- A "no-show" is logged automatically if the appointment is not marked complete by end of day.

#### Key Functionalities
- Prevents double-booking on the same slot
- Direct hand-off from appointment → consultation → invoice
- Calendar can be printed for the day or the week

---

### 7.7 Lab Test Management Module

#### Feature Overview
A catalog of lab tests offered by the hospital plus a workflow for ordering tests against patients, recording results, and printing reports.

#### Detailed Feature Breakdown

1. **📚 Lab Test Catalog**
    - Master list of tests with name, category (Hematology, Biochemistry, Urine, Imaging, etc.), and price
    - Add, edit, archive tests
    - Mark tests as active or discontinued

2. **🧪 Order a Test**
    - Select patient and one or more tests
    - Capture referring doctor
    - Capture sample collection date and time
    - Auto-generated Lab Order ID

3. **📝 Record Results**
    - Enter result values per test parameter
    - Reference range (normal / abnormal flag)
    - Free-text observations and conclusions
    - Attach scanned reports (image or PDF)

4. **📄 Generate Lab Report**
    - Professional, printable report with hospital letterhead
    - Patient details, doctor, test name, results, reference ranges
    - Signature block for the lab technician and pathologist

5. **🔍 Search & Filter**
    - By patient, doctor, date range, test, or status (Pending, Completed)

6. **💵 Auto-Billing**
    - Lab orders flow into the billing module so charges are not missed
    - Bundle multiple tests into a single invoice

7. **📊 Test Volume Reports**
    - Most-ordered tests
    - Revenue by test category

#### User Interactions
- Receptionist adds three tests to a patient's order; charges appear instantly on the invoice.
- Lab technician opens "Pending Tests", enters results, and prints the report.
- Doctor reviews lab history from the patient's profile.

#### Key Functionalities
- Centralized test catalog used everywhere
- Linkage between order, result, invoice, and patient history
- Result archive that survives even if the original printout is lost

---

### 7.8 Medicine & Pharmacy Inventory Module

#### Feature Overview
A purpose-built inventory system for the hospital pharmacy that tracks every medicine batch, prevents expired-medicine sales, and warns staff before stock runs out.

#### Detailed Feature Breakdown

1. **💊 Medicine Master List**
    - Name, generic name, strength, form (tablet, syrup, injection)
    - Manufacturer, supplier, category
    - Default purchase and sale prices
    - Reorder level (minimum stock)

2. **📦 Batch & Stock Management**
    - Multiple batches per medicine, each with its own expiry date and quantity
    - Auto-deduction from the **earliest-expiring batch first** (FEFO)
    - Manual stock adjustment with reason (damage, return, audit correction)

3. **📅 Expiry Tracking**
    - Configurable warning window (e.g., expiring within 45 days)
    - Dedicated "Expired Medicines" view
    - Block-sale option for expired stock

4. **🛒 Stock In / Stock Out**
    - Stock-in entry with supplier, invoice reference, batch, and purchase price
    - Stock-out happens automatically when a medicine is billed; manual stock-out also allowed

5. **🚨 Low-Stock Alerts**
    - Dashboard alerts when quantity falls below the reorder level
    - Suggested reorder quantity

6. **🧾 Pharmacy Sale Workflow**
    - Quick search and add medicines to an invoice
    - Real-time price and stock check
    - Prescription reference (link to doctor's prescription if available)

7. **📊 Stock Reports**
    - Current stock value (purchase price × quantity)
    - Slow-moving and fast-moving medicines
    - Profit margin per medicine

8. **🗃️ Suppliers Directory**
    - Supplier name, contact, address
    - Purchase history per supplier

#### User Interactions
- Pharmacist receives new stock and records it batch-wise in under a minute.
- The system automatically picks the soonest-to-expire batch when a sale is made.
- Owner sees on the dashboard that "Paracetamol 500mg is below reorder level" and orders more.

#### Key Functionalities
- True batch-level inventory rather than a flat quantity number
- Prevents the most common pharmacy mistakes: overselling, expiry, double-entry
- Inventory value visible at any moment

---

### 7.9 Billing & Invoice Management Module

#### Feature Overview
The financial backbone of the hospital. A flexible invoice builder that combines consultation fees, lab tests, medicines, room charges, procedure packages, and other services into a single, clearly itemized bill.

#### Detailed Feature Breakdown

1. **🧾 Create Invoice**
    - Select patient (live search by name, phone, or ID)
    - Add line items from any **user-defined category** (categories live in Module 7.20 — there are no fixed/pre-built categories shipped with the product). Typical categories the hospital may create include consultation, lab tests, medicines, cabin/bed, OT, packages, etc.
    - For each line, the receptionist picks a category + item: name and unit price prefill from the category configuration; quantity is entered.
    - System calculates the gross total, applies discounts (see below), tax, and shows the **Grand Total in figures and in words**.
    - **Invoice number is generated automatically by the system backend** in strict sequence (format from Hospital Settings, e.g. `INV-2026-0001`). The number is never typed or changed by the user.
    - **QR code** is automatically embedded on every printed and PDF invoice, encoding the invoice number, patient ID, total, and date for quick verification or future scan-based lookup.

2. **🎟️ Flexible Discount System (Critical)**

    The discount system must reflect real hospital practice. Discounts are **not one-size-fits-all** and the system must enforce per-category rules while distributing the total fairly.

    **2.1 Discount Modes** — at the moment of billing, the user may apply:
    - A **fixed-amount** total discount on the invoice, OR
    - A **percentage** total discount on the invoice, OR
    - A **per-line** discount typed directly on a single line item (also fixed-amount or percentage).

    **2.2 Per-Category Eligibility** (defined in Module 7.20)
    - Each category carries an **`Allow Discount` flag**. If false, no discount can ever be applied to lines of that category, regardless of total invoice discount.
    - Each discount-allowed category carries a **maximum allowed discount**, expressed either as a percentage (e.g., max 10%) or as a fixed amount (e.g., max ₹50/unit).
    - Sensitive categories such as medicines typically have strict, low maximums.

    **2.3 Automatic Distribution Engine**
    - When the user enters a **single total discount** for the invoice, the system distributes it across **only the eligible (discount-allowed) line items**, proportional to each line's value, while respecting each line's category maximum.
    - If the requested total discount exceeds what the eligible lines can absorb (after each line is capped at its category max), the system shows a clear message: *"Maximum possible discount on this invoice is ₹X. Please reduce the discount or remove the cap on category Y."* — the user can then lower the discount or override (with admin permission) where allowed.
    - Lines from non-discount categories are **never** touched by the distribution.
    - The final per-line discount is shown on the invoice for full transparency.

    **2.4 Total Discount is Variable Per Patient**
    - There is no fixed hospital-wide discount. Different patients receive different totals — concession patients, staff family, charity cases, etc. — and the engine recomputes the distribution in real time as the user types the total.

    **2.5 Doctor Consultation Fee Discount**
    - If a Consultation line is added, the doctor-specific fee discount and revisit benefit (Module 7.5) apply to that line first, before the invoice-level discount distribution.

    **2.6 Reason for Discount**
    - A reason is **mandatory** for any discount above a configurable threshold (defined in Hospital Settings). The reason is recorded and shown in the audit trail.

3. **💵 Tax / VAT (Optional)**
    - Apply tax/VAT if configured in Hospital Settings
    - Tax is computed on the post-discount amount of each taxable line
    - Itemized tax shown on the printed invoice

4. **💳 Initial Payment at Invoice Creation**
    - Capture amount paid and payment method (Cash, Card, Bank Transfer, Mobile Banking)
    - Calculate balance due

5. **📋 Invoice List View**
    - Searchable, filterable list (by patient, date, paid/unpaid, doctor)
    - Color-coded payment status: Paid, Partially Paid, Unpaid, Overdue
    - Standard action buttons: **View, Create, Update, Delete, Print** (visibility per role — see Module 7.2 and Section 11)

6. **🔍 Invoice Detail View**
    - Full breakdown of items, per-line discounts, total discount, tax, payments, balance
    - Linked patient profile, prescription, and lab orders
    - Standard action buttons: **View, Update, Delete (Cancel/Void), Print, Add Payment**

7. **🖨️ Printable Invoice**
    - Professional, print-ready layout with hospital letterhead
    - Itemized table including the discount applied per line, totals, payment summary, balance due
    - **QR code** in the header or footer area
    - Footer with terms and "Thank you" message
    - **Standard developer footer line** (very small font) at the very bottom — see Module 7.19
    - Reprint option from any payment in the future

8. **🚫 Cancel / Void Invoice**
    - Restricted to administrators (and any other role granted the Delete permission for invoices)
    - Requires a reason; original invoice is preserved as "Void" with audit trail
    - Refund workflow if a payment was already collected

9. **📤 Export**
    - Export invoice list to CSV/Excel
    - Export individual invoice as PDF (with QR code)

10. **🔁 Auto-Linkages**
    - Each line item creates a corresponding income record
    - Medicine items deduct stock automatically
    - Invoice attaches to the patient's profile and visit history

#### User Interactions
- Receptionist creates a complete invoice for an outpatient (consultation + 2 medicines + 1 lab test) in under 90 seconds; invoice number and QR code appear automatically.
- A patient is given a ₹500 total discount; the system distributes it across consultation and lab test lines (medicine line is capped at ₹50 max as per category rules), and the user sees the per-line breakdown before confirming.
- The pharmacy stock for those two medicines is updated automatically as the invoice is saved.
- Owner reviews unpaid invoices each Friday and follows up.

#### Key Functionalities
- One invoice can mix services and goods seamlessly
- Strong calculation engine that handles discounts, tax, partial payments
- Every invoice is the single source of truth — income, stock, and patient history all stay in sync

---

### 7.10 Payment & Receipt Management Module

#### Feature Overview
Handles the full life of a payment — from the first deposit at invoice creation to the final settlement, with proper receipts at every step.

#### Detailed Feature Breakdown

1. **➕ Add Payment to an Existing Invoice**
    - Capture amount, payment method, collector name, date, and remarks
    - System recomputes total paid and remaining balance
    - Multiple partial payments per invoice supported

2. **💳 Payment Methods**
    - Cash, Credit/Debit Card, Bank Transfer, Mobile Banking (bKash, Nagad, Rocket)
    - Reference / transaction number capture for non-cash payments

3. **🧾 Payment Receipt**
    - Each payment generates a printable receipt
    - Includes invoice reference, amount paid, balance due, collector, date, method

4. **📊 Outstanding Balance View**
    - List all invoices with balance due
    - Sort by oldest, largest, or by patient
    - One-click payment recording from this list

5. **📅 Daily Cash Collection Summary**
    - Day-end summary of all collections by payment method
    - Used by reception and accounts for cash-drawer reconciliation

6. **🔁 Refunds**
    - Refund workflow against a paid invoice
    - Reason and approval required (admin-only)
    - Refund receipt printed

7. **🔔 Due Reminders**
    - Optional **email** reminder for outstanding dues

#### User Interactions
- Patient comes back two days later to clear the balance — the receptionist finds the invoice, records the payment, and prints a receipt in three clicks.
- At the end of the day, reception prints the cash-collection summary for handover to accounts.

#### Key Functionalities
- Multiple payments per invoice with full traceability
- Always-accurate balance and total-paid figures
- Receipts that can be reprinted from any future date

---

### 7.11 Expense & Debit Voucher Module

#### Feature Overview
Records every rupee/taka leaving the hospital — salaries, supplies, utilities, repairs — with proper supporting documentation.

#### Detailed Feature Breakdown

1. **➕ Record Expense**
    - **Category** — chosen from the **user-defined Expense Category list** (Module 7.20). The product ships with **no fixed expense categories**; the hospital creates and maintains its own list (e.g., Surgeon Charge, Staff Salary, Utilities, Repair & Maintenance, etc.).
    - Amount in figures and auto-generated amount in words
    - Paid To (person or vendor name)
    - Phone, address, and details of the recipient
    - **Voucher number is generated automatically by the system backend** in strict sequence (format from Hospital Settings, e.g. `DV-2026-0001`). The number is never typed by the user.
    - Date of expense
    - Remarks (mandatory for any category configured to require remarks — typically the catch-all "Other" category)
    - Optional attachment: scanned bill or photograph

2. **🧾 Debit Voucher Print**
    - Professional voucher layout with hospital letterhead
    - **QR code** automatically embedded on every printed and PDF voucher (encodes voucher number, amount, paid-to, date)
    - Ready to be signed by recipient and approver
    - **Standard developer footer line** (very small font) at the very bottom — see Module 7.19
    - Reprint option

3. **📋 Expense List & Filters**
    - Filter by date range, category, paid-to person, amount range
    - Search by voucher number
    - Total of filtered list shown at the top
    - Standard action buttons: **View, Create, Update, Delete, Print**

4. **✏️ Update / Delete Expense**
    - Updates captured in audit trail
    - Delete restricted by permission (admin by default) with confirmation

5. **🔁 Recurring Expenses (Optional)**
    - Mark salaries, rent, and utilities as recurring monthly
    - System reminds the accountant on the due day (see Section 12 — Scheduled Tasks)

6. **📊 Expense Analytics**
    - Total expense by category and by month
    - Top 5 expense categories
    - Comparison with previous period

#### User Interactions
- Accountant pays the electricity bill, records the expense, prints the debit voucher for the manager's signature, and attaches the scanned bill — all from one screen.
- At month-end, the owner sees salary, supplies, and utilities broken down by category.

#### Key Functionalities
- Every cash outflow is documented and printable
- Categorization enables meaningful financial reporting
- Audit-friendly with attachments and remarks

---

### 7.12 Income Tracking Module

#### Feature Overview
A granular view of every rupee/taka coming in. Income records are auto-created from invoices but can also be entered manually for non-invoice receipts.

#### Detailed Feature Breakdown

1. **📋 Income List**
    - Every income line — auto from invoices or manual entry
    - Filter by category, date range, collector, or invoice
    - Total of filtered list shown at the top

2. **➕ Manual Income Entry**
    - For income not tied to a patient invoice (e.g., donations, equipment rental)
    - Category, item name, amount, remarks

3. **🔍 Income Detail View**
    - Linked invoice (if any) and linked patient
    - Discount applied (if any) and net adjusted amount
    - Created by, date, remarks

4. **✏️ Edit / Delete Income**
    - Restricted; edits captured in audit trail
    - Auto-recompute totals on the linked invoice if changed

5. **📊 Income Analytics**
    - Income by category, doctor, day, week, month
    - Top revenue-generating services

#### User Interactions
- Owner clicks "Income by Category — This Month" and immediately sees how much came from consultations vs. lab tests vs. medicine sales.
- Accountant adds a one-time donation income that does not belong to any invoice.

#### Key Functionalities
- Single ledger of income across all sources
- Always reconciles with invoice totals
- Foundation for the Profit & Loss report

---

### 7.13 Accounting & Financial Summary Module

#### Feature Overview
A lightweight ledger that gives the owner and accountant a single, trustworthy view of the hospital's financial position without the complexity of full accounting software.

#### Detailed Feature Breakdown

1. **📓 Daily Cash Book**
    - Opening balance, all income, all expenses, closing balance for the day
    - Printable end-of-day report
    - Variance flag if physical cash doesn't match the system

2. **📅 Month-End Close**
    - Lock the previous month's records to prevent accidental edits
    - Month-end summary with totals and signatures

3. **💰 Receivables Ledger**
    - All outstanding patient balances
    - Aging buckets (0-30 days, 30-60 days, 60-90 days, 90+ days)

4. **💸 Payables Ledger**
    - Optional: vendor dues if recorded as expenses on credit
    - Pending payment list

5. **🧮 Profit & Loss View**
    - Quick view of income, expenses, and net profit for any date range
    - Comparison with previous period

6. **🔐 Period Locking**
    - Once a month is closed, edits require admin override with audit trail

#### User Interactions
- Accountant runs day-end close every evening to confirm the cash drawer matches the system.
- Owner closes the month on the 1st and the prior month is now read-only.

#### Key Functionalities
- Trustworthy, locked monthly history
- Receivables and payables visible at a glance
- Bridge between operational data and financial reporting

---

### 7.14 Reports & Analytics Module

#### Feature Overview
A polished reporting center that turns daily data into the insights owners and accountants actually use.

#### Detailed Feature Breakdown

1. **📊 Profit & Loss Report**
    - Filter by custom date range
    - Summary cards: Total Income, Total Expenses, Net Profit
    - Income-by-category bar chart
    - Expense-by-category bar chart
    - Income-vs-Expense pie chart
    - Tabular breakdown by category
    - Export as professional PDF and Excel

2. **🧾 Sales / Invoice Report**
    - Invoices issued, paid, partially paid, unpaid in a period
    - Total revenue, average invoice value, top-paying patients

3. **💊 Pharmacy Report**
    - Stock value, fast/slow movers, near-expiry, expired
    - Sales by medicine and supplier

4. **🧪 Lab Report**
    - Tests ordered, revenue, top tests, pending results

5. **👥 Patient Report**
    - New vs returning patients
    - Inpatient vs outpatient ratio
    - Demographic distribution (gender, age, location)

6. **👨‍⚕️ Doctor Performance Report**
    - Patients seen, revenue generated, avg consultation time

7. **📦 Stock Movement Report**
    - All stock-in and stock-out within a period

8. **📥 Export Options**
    - PDF (with hospital letterhead and charts)
    - CSV / Excel
    - Print directly

9. **🗓️ Scheduled Reports (Optional)**
    - Auto-email a daily/weekly/monthly summary to selected recipients

#### User Interactions
- Owner clicks "This Month — Profit & Loss" and instantly sees the financial pulse of the clinic.
- Accountant exports the monthly P&L as PDF for the auditor.

#### Key Functionalities
- Visual, presentation-quality reports without manual work
- All reports respect the user's role (e.g., financial reports admin-only)
- Charts, tables, and PDFs all look consistent and professional

---

### 7.15 Dashboard Module

#### Feature Overview
The first screen every user sees after sign-in — tailored by role to show the most important numbers and tasks for the day.

#### Detailed Feature Breakdown

1. **🏥 Hospital Snapshot Card**
    - Hospital name, logo, address, contact

2. **📈 Key Performance Indicators (Owner / Admin)**
    - Today's revenue
    - Today's expenses
    - Today's appointments
    - Today's new patients
    - Outstanding receivables

3. **🚨 Action Items**
    - Expiring medicines (within configured window)
    - Expired medicines
    - Low-stock medicines
    - Unpaid invoices over 30 days

4. **📅 Today's Activity (Receptionist)**
    - Today's appointments queue
    - Today's invoices
    - Cash collected today

5. **🧪 Today's Activity (Lab / Pharmacy)**
    - Pending lab tests / dispenses

6. **🔔 Notifications Bell**
    - Unread alerts and reminders

7. **⚡ Quick Actions**
    - One-click: New Invoice, New Patient, New Appointment, New Expense

#### User Interactions
- Owner signs in at 9 AM, sees yesterday's revenue, today's appointments, and any urgent stock alerts at a glance.
- Receptionist immediately sees today's queue without navigating elsewhere.

#### Key Functionalities
- Role-aware: each user sees what matters to them
- Lightweight and fast — never feels heavy
- Every card is a link to the underlying detail screen

---

### 7.16 Notifications & Alerts Module

#### Feature Overview
A centralized notification system that surfaces what needs attention so important things never slip through the cracks.

#### Detailed Feature Breakdown

1. **🔔 In-App Notification Center**
    - Bell icon with unread count
    - Categorized list: Stock, Finance, Appointments, Security
    - Mark as read, dismiss, or jump-to-action

2. **📦 Stock Alerts**
    - Low-stock medicine
    - Expiring within configured window
    - Already-expired stock present

3. **💵 Financial Alerts**
    - Overdue invoices
    - Unusually large expense entries (above a configured threshold)

4. **📅 Appointment Alerts**
    - Today's upcoming appointments
    - Cancellations

5. **🛡️ Security Alerts**
    - New device sign-in
    - Multiple failed login attempts
    - Password changed

6. **📧 Optional Email Delivery**
    - Choose which alerts also get delivered to the user's **email** (mobile/SMS delivery is not used)
    - Owner-only daily summary email

7. **⚙️ Notification Preferences**
    - Per-user control over which notifications they want to receive

#### User Interactions
- Owner gets a daily 8 AM email with yesterday's revenue, today's appointment count, and any expiring stock.
- Pharmacist sees "5 medicines low stock" the moment they sign in.

#### Key Functionalities
- Nothing important goes unnoticed
- Quiet enough not to be annoying — configurable per user
- Acts as a to-do list, not just a feed

---

### 7.17 Audit Log & Activity History Module

#### Feature Overview
A tamper-evident record of every meaningful action performed in the system — essential for accountability, troubleshooting, and compliance.

#### Detailed Feature Breakdown

1. **📜 Activity Log**
    - Who, what, when, from which computer
    - Covers: sign-in, sign-out, create/update/delete on every major record

2. **🔍 Search & Filter**
    - By user, action type, module, date range
    - Quick filters: "Today", "This Week", "By me", "By admin"

3. **🛡️ Read-Only & Tamper-Evident**
    - No editing or deletion of audit entries by anyone, including admins
    - Sequential numbering to detect missing entries

4. **👤 User Activity Timeline**
    - From a user's profile, view their full action history

5. **🗄️ Record Change History**
    - For any patient, invoice, or medicine, see "edited by X on date Y" with old vs new values

6. **📤 Export**
    - Export logs to CSV/PDF for management or auditor review

#### User Interactions
- Owner investigates a discrepancy and sees exactly which staff member edited which invoice and when.
- Auditor exports the past quarter's activity log to verify financial controls.

#### Key Functionalities
- Builds trust between owner and staff through transparency
- Helps recover from accidental changes by showing what was changed
- Simple but powerful compliance foundation

---

### 7.18 Backup & Restore Module

#### Feature Overview
Because the system runs on a desktop, **automated backups are non-negotiable**. This module makes data safety effortless.

#### Detailed Feature Breakdown

1. **🔁 Automatic Backups**
    - Daily automatic backup at a configurable time (default: 11 PM)
    - Stored to a chosen location (local folder, USB drive, network drive)
    - Retains the last N backups (configurable)

2. **🖱️ Manual Backup**
    - One-click "Backup Now" from settings
    - Useful before major changes (e.g., software update)

3. **♻️ Restore from Backup**
    - List of available backups with dates and sizes
    - Restore wizard with strong confirmation prompts
    - Preview metadata (number of patients, invoices, etc.) before restore

4. **☁️ Optional Cloud Backup**
    - Encrypted backup to a configured cloud destination (Google Drive, OneDrive)
    - Uploaded only when an internet connection is available

5. **🔐 Backup Encryption**
    - Backups are protected with a passphrase
    - Restore requires the passphrase

6. **📊 Backup Health**
    - Last successful backup date prominently shown on the dashboard
    - Failed backup alert

#### User Interactions
- Owner connects a USB stick once a week and the system automatically copies the latest backup.
- After a hard-drive failure, the technician restores yesterday's backup and the hospital is up and running in minutes.

#### Key Functionalities
- Set-and-forget data protection
- Restoration is straightforward and safe
- Visible reassurance that backups are happening

---

### 7.19 Print & Document Center Module

#### Feature Overview
A unified, polished printing experience across the system — ensuring every printed document carries the hospital's branding and looks professional.

#### Detailed Feature Breakdown

1. **🧾 Document Types Supported**
    - Invoice and payment receipt
    - Debit voucher (expense)
    - Lab test report
    - Prescription (when added)
    - Patient registration card
    - Day-end cash report
    - Profit & Loss report (PDF)
    - Stock summary

2. **🎨 Consistent Branding**
    - Every document carries the hospital logo, address, and contact in the header
    - Configurable footer notes (terms, "thank you", etc.)

3. **📌 Standard Developer Footer (Mandatory, One-Time, Permanently Locked)**
    - The very last line of every printable document (invoice, debit voucher, lab report, prescription, registration card, day-end report, P&L, stock summary) is a **single-line developer credit in very small font**:
        > *This system is developed by: www.domainname.com, email: yourname@google.com*
    - **Set once, locked forever:** the website and email values are entered exactly **one time** during the first-time setup wizard (see Section 14). After they are saved:
        - The fields become **read-only** in Hospital Settings (greyed-out, no Update or Delete button)
        - **No role — including the admin — can change, update, blank, or delete them**
        - The system has no admin override, no "unlock" button, no SQL-level edit path exposed in the UI
        - Any attempt to tamper with the underlying record is rejected by the backend and logged in the audit trail as a security event
    - The footer is rendered on **every** printable document — it cannot be hidden, suppressed, or omitted on a per-document basis
    - Font size and color are deliberately small/light so they do not distract from the document but are always present and legible

4. **🔳 QR Codes**
    - Invoices and debit vouchers always carry an auto-generated QR code (see Modules 7.9 and 7.11). The QR encoder is part of this print engine so the encoding is identical everywhere.

5. **🖨️ Print Preview**
    - Always preview before printing
    - Adjust page size, orientation, copies

6. **📄 PDF Export**
    - Save any printable document as a PDF (with developer footer and QR where applicable)
    - One-click email attachment (when email is configured)

7. **🧷 Reprint Anytime**
    - Every historical document can be reprinted from its detail page

#### User Interactions
- Receptionist prints an invoice for a patient and the layout is exactly the same as every other invoice the hospital has issued.
- Owner saves the monthly P&L as PDF and emails it to the auditor.

#### Key Functionalities
- Branded, polished output — never amateur-looking
- All document generation goes through one preview/print engine for consistency

---

### 7.20 Category & Item Management Module

#### Feature Overview
A central, **user-managed** catalog of every category and item that can appear on an invoice or a debit voucher. The product **does not ship with any fixed or pre-defined categories** — the hospital builds its own list to match its actual services, items, and expense heads. This module is the source of truth for everything billable and everything spendable.

#### Detailed Feature Breakdown

1. **🗂️ Two Top-Level Catalogs**
    - **Invoice (Income) Categories** — what the hospital charges patients for: consultation, lab tests, medicine, cabin/bed, OT, packages, services, etc.
    - **Debit Voucher (Expense) Categories** — what the hospital pays for: salaries, utilities, supplies, repairs, etc.
    - Each catalog is independent; categories created in one do not appear in the other.

2. **➕ Create Category**

    Each category captures:
    | Field | Notes |
    |-------|-------|
    | **Category Name** | Free text (e.g., "Doctor Consultation Fee") |
    | **Category Code** | Short, unique code (e.g., `CONS`, `MED`, `OT`, `SAL`) — used in reports and item codes |
    | **Default Price** | Default unit price; can be overridden per item (see Items below) |
    | **Allow Discount?** | Yes / No — if No, no discount can ever be applied to this category, even from a total invoice discount |
    | **Maximum Discount Type** | Percentage *or* Fixed Amount |
    | **Maximum Discount Value** | Numeric value (e.g., 10% or ₹50) — the upper limit when discounts are applied |
    | **Require Remarks?** | Force the user to enter a reason when this category is selected (typical for "Other") |
    | **Active?** | Soft-disable a category without deleting historical records |

3. **🧱 Items inside a Category (Optional Two-Level Structure)**
    - Optionally, a category can contain **named items** (e.g., the "Lab Test" category contains items "CBC", "X-Ray Chest", "ESR"). Each item inherits the category's discount rules but can override the price.
    - Categories without items behave as a single line type (e.g., a "Cabin Charge" category can simply be priced at category level).

4. **✏️ Manage Categories & Items**
    - Standard action buttons: **View, Create, Update, Delete** (delete is soft-delete; historical invoices/vouchers are preserved with their original snapshot).
    - Bulk import via CSV for fast initial setup at a new hospital.

5. **🔎 Search & Filter**
    - Search by name or code
    - Filter by Active/Inactive, Allow-Discount Yes/No, type (Income / Expense)

6. **🛡️ Discount Rule Enforcement**
    - The discount engine in Module 7.9 reads category rules from this module on every calculation. Changes to a rule take effect for new invoices immediately; historical invoices keep the rule that was in force when they were issued.

7. **📤 Export**
    - Export the full catalog to CSV/Excel — handy when onboarding a new hospital that wants to start from a similar setup.

#### User Interactions
- During first-time setup, the admin defines ~15 invoice categories and ~10 expense categories that mirror how the hospital actually works. No engineering needed.
- When the hospital starts offering a new service, the admin creates a new category in under a minute and it is instantly available in invoice creation.
- When pharmacy management decides medicines may receive at most 5% discount, the admin updates the Medicine category and the discount engine respects the new cap on every future invoice.

#### Key Functionalities
- The **single place** that defines what can be billed/spent and how it can be discounted
- Same data model serves both invoices and debit vouchers
- Codes feed into reports and analytics for clean grouping
- Makes the product fully **reusable for any hospital**: a new client just defines its own categories — no code change required (see Section 14)

---

## 8. Cross-Cutting Requirements

These requirements apply across every module.

### 8.1 Usability
- Single sign-in for the entire system
- Consistent layout, buttons, and terminology across all screens
- Minimum-click workflows for daily tasks
- Friendly error messages with suggested next steps
- Keyboard shortcuts for power users (e.g., Ctrl + N for new invoice)

### 8.2 Accessibility
- High-contrast, readable typography
- Light and dark themes
- Keyboard navigation for all primary actions
- Resizable text

### 8.3 Performance
- Sign-in to dashboard in under 2 seconds
- Search results within 500 milliseconds
- Smooth scrolling and instant tab switching even with thousands of records

### 8.4 Reliability & Data Safety
- Atomic save operations: no half-written records
- Auto-recovery if the application is closed unexpectedly
- Transactional invoice + stock + income updates: all-or-nothing
- Daily automatic backup (see Module 7.18)

### 8.5 Security
- Hashed password storage
- Role-based access control
- Audit trail for every meaningful change
- Optional account lockout and OTP verification
- Session timeout and "sign out from all devices"

### 8.6 Localization
- Default language: English
- Currency symbol and number formatting respect Hospital Settings
- Date format follows Hospital Settings
- All printed documents support local language characters where applicable

### 8.7 Offline Operation (LAN-Internal)
- Fully usable on the hospital LAN without external internet
- Internet only required for optional features (cloud backup, email-OTP delivery, email reminders, remote port-forwarded access)

### 8.8 Installation & Update
- **Admin computer**: single installer that includes the backend server, database, and full UI
- **Other staff computers**: lightweight frontend (Electron client or modern browser) that connects to the admin computer over the LAN — no database, no full backend installed
- Automatic update notification on the admin computer with one-click install; frontend clients update automatically on next launch
- Rollback to previous version if an update causes problems

### 8.9 Multi-User Concurrent Access
- Multiple staff (receptionist, pharmacist, lab tech, doctor, accountant) can use the system **simultaneously** from their own computers over the LAN
- All data is read from and written to the **single database on the admin computer** — there is one source of truth, never multiple out-of-sync copies
- The system handles concurrent edits safely: the second writer is shown the latest version with a clear conflict message rather than silently overwriting
- A user list on the admin's dashboard shows who is currently signed in and from which workstation

---

## 9. Roles & Permission Matrix

A baseline view of who can do what. **Every cell is configurable by the admin** from a dedicated permissions screen — the admin can grant or revoke any of the standard actions (View / Create / Update / Delete / Print / Approve) for any role on any module without code changes.

The matrix below uses the **standard action vocabulary** defined in Section 11 — every module exposes the same verbs in the same order, so a permission is the same idea regardless of where it appears.

| Module | Admin | Doctor | Receptionist | Pharmacist | Lab Tech | Accountant | Nurse |
|--------|:-----:|:------:|:------------:|:----------:|:--------:|:----------:|:-----:|
| Authentication (sign in / out) | V/C/U/D | V/C/U/D | V/C/U/D | V/C/U/D | V/C/U/D | V/C/U/D | V/C/U/D |
| Staff Management | V/C/U/D | — | — | — | — | — | — |
| Hospital Settings | V/U | — | — | — | — | — | — |
| Category & Item Management | V/C/U/D | — | — | — | — | V (read-only) | — |
| Patient | V/C/U/D | V | V/C/U | V | V | V | V/C/U |
| Doctor | V/C/U/D | V (own) | V | — | — | — | — |
| Appointment | V/C/U/D | V/C/U | V/C/U/D | — | — | — | — |
| Lab Test | V/C/U/D | V/C | V/C | — | V/U/Print | — | — |
| Medicine & Pharmacy | V/C/U/D | V | V | V/C/U | V | V | V |
| Invoice | V/C/U/D/Print | V | V/C/Print | V/C/Print | — | V/Print | — |
| Invoice — Cancel/Void (Delete) | D | — | — | — | — | — | — |
| Payment | V/C/Print | — | V/C/Print | V/C/Print | — | V/C/Print | — |
| Refund | V/C/Approve | — | — | — | — | V/C | — |
| Expense / Debit Voucher | V/C/U/D/Print | — | — | — | — | V/C/U/Print | — |
| Income | V | — | — | — | — | V | — |
| Reports — Financial | V/Print | — | — | — | — | V/Print | — |
| Reports — Operational | V/Print | V/Print | V/Print | V/Print | V/Print | V/Print | V/Print |
| Audit Log | V | — | — | — | — | V | — |
| Backup & Restore | V/C/U/D | — | — | — | — | — | — |
| Notifications (own) | V | V | V | V | V | V | V |

**Legend:** V = View, C = Create, U = Update, D = Delete, Print = Print/Export, Approve = approve a submitted action, "—" = no access.

---

## 10. User Experience Principles

The following principles guide every screen and interaction:

1. **Clarity over Cleverness** — every label, button, and message says what it means in plain language.
2. **Consistency** — buttons, colors, layouts, and terminology are the same everywhere.
3. **Forgiveness** — destructive actions always confirm; soft-delete preferred over hard-delete.
4. **Speed** — common workflows are fast; the keyboard alone can drive most screens.
5. **Trust** — every important number is accurate, every action is logged, and every backup is reliable.
6. **Calm Defaults** — sensible defaults reduce cognitive load; the app does not nag the user.
7. **Branded Polish** — every printed document and screen feels professional and on-brand.

---

## 11. Standard Action Vocabulary & UI Consistency

Every screen in the system uses the **same set of action verbs, in the same order, with the same icons and colors**, so a user who learns the pattern in one module instantly knows how every other module works.

### 11.1 The Standard Verbs

| Verb | Meaning | Default Icon | Default Color |
|------|---------|--------------|---------------|
| **View** | Open a record's read-only detail page | 👁 eye | Neutral / blue |
| **Create** | Add a brand-new record | ➕ plus | Primary / green |
| **Update** | Modify an existing record | ✏ pencil | Neutral / amber |
| **Delete** | Remove (soft-delete by default) | 🗑 trash | Danger / red |
| **Print** | Print or export to PDF | 🖨 printer | Neutral / grey |
| **Approve** | Approve a request that needs sign-off (e.g., refund, large discount) | ✅ check | Success / green |

### 11.2 Rules
- **Same name, same place** — every list view shows the same buttons in the same toolbar position.
- **No synonyms** — never "Edit" in one module and "Modify" in another. Always **Update**. Never "Remove" or "Cancel" in place of **Delete** (Cancel/Void of an invoice is implemented as Delete with reason).
- **Permission-aware** — buttons the current user is not allowed to use are hidden, not shown disabled, to avoid clutter.
- **Confirmation** — every Delete asks for confirmation; destructive deletes (hard-delete) require an admin to retype the record name.
- **Admin Control** — the admin can grant or revoke any of these verbs for any role on any module from a single Permissions screen (see Section 9).

### 11.3 Application
This vocabulary applies to: Patients, Doctors, Appointments, Lab Tests, Medicines, Invoices, Payments, Expenses (Debit Vouchers), Categories & Items, Staff, Reports, Backup, and every other listing or detail screen in the product.

---

## 12. Scheduled & Background Tasks

The system runs a small set of automated jobs in the background. They are documented here in one place so admins, accountants, and the build team know exactly **what runs, when, and where the result is used**.

| # | Task | Default Schedule | Where it runs | Where the result appears |
|---|------|------------------|---------------|--------------------------|
| 1 | **Daily Database Backup** | Every day at 23:00 (configurable in Hospital Settings) | Admin computer (server) | Module 7.18 — Backup health card on Dashboard |
| 2 | **Cloud Backup Sync (optional)** | Within 30 min of the daily backup, when internet is available | Admin computer | Module 7.18 — last cloud-sync timestamp |
| 3 | **Medicine Expiry Scan** | Every day at 06:00 | Admin computer | Module 7.16 — Stock Alerts; Module 7.15 — Dashboard "Expiring soon" card; uses the user-configurable expiry-warning window from Hospital Settings |
| 4 | **Low-Stock Scan** | Every day at 06:00 | Admin computer | Module 7.16 — Stock Alerts; Module 7.15 — Dashboard "Low stock" card |
| 5 | **Overdue Invoice Scan** | Every day at 07:00 | Admin computer | Module 7.16 — Financial Alerts; Module 7.13 — Receivables aging |
| 6 | **Recurring Expense Reminder** | Every day at 08:00 | Admin computer | Module 7.11 — accountant reminder; Module 7.16 — Financial Alerts |
| 7 | **Appointment Reminder Email** | 24h and 1h before each appointment | Admin computer | Module 7.6 — patient reminder (uses email when patient email is on file) |
| 8 | **Owner Daily Summary Email** | Every day at 08:00 (configurable) | Admin computer | Module 7.16 — owner-only digest with yesterday's revenue, today's appointments, alerts |
| 9 | **Day-End Cash Close (suggested)** | Every day at 22:30 (suggested, not auto-locking) | Admin computer | Module 7.13 — pre-fills the day's cash book for accountant to confirm |
| 10 | **Email-OTP Cleanup** | Every hour | Admin computer | Authentication Module 7.1 — purges expired OTP records |
| 11 | **Failed-Login Lock Reset** | Every 15 minutes | Admin computer | Module 7.1 — releases temporary account locks past their cool-down |
| 12 | **Audit Log Archive (optional)** | First day of each month | Admin computer | Module 7.17 — older entries moved to a compressed archive while staying searchable |

**Operational notes**
- All scheduled tasks run on the **admin computer** (the server). Frontend-only client computers do not need to be on for the scheduled jobs to fire.
- Every task logs success/failure into the audit trail with a timestamp.
- The admin can re-run any task on demand from a "Scheduled Tasks" screen in Settings.
- A failure of any task surfaces as an alert on the dashboard (Module 7.16) the next morning.

---

## 13. Deployment Architecture (Single-Hospital, Multi-User LAN)

### 13.1 Topology

```
                ┌─────────────────────────────────┐
                │   ADMIN COMPUTER (Server + UI)  │
                │   - Backend API                 │
                │   - Database (single source)    │
                │   - Scheduled tasks             │
                │   - Full UI                     │
                └─────────────┬───────────────────┘
                              │  Hospital LAN  (or port-forwarding from outside)
       ┌──────────────────────┼──────────────────────┐
       │                      │                      │
┌──────┴──────┐        ┌──────┴──────┐        ┌──────┴──────┐
│ Reception   │        │ Pharmacy    │        │ Lab / Acct  │
│ Frontend    │        │ Frontend    │        │ Frontend    │
│ (Electron   │        │ (Electron   │        │ (Electron   │
│  or Browser)│        │  or Browser)│        │  or Browser)│
└─────────────┘        └─────────────┘        └─────────────┘
```

### 13.2 Components

| Component | Where it lives | Responsibility |
|-----------|---------------|----------------|
| **Backend API** | Admin computer only | Business rules, permissions, calculations, scheduled tasks |
| **Database** | Admin computer only | The hospital's single source of truth — all patient, billing, stock, financial data |
| **Admin UI** | Admin computer | Full UI (admin sees every module they have permission for) |
| **Frontend Client** | Each staff computer | Lightweight Electron app **or** a modern browser pointed at the admin computer's URL — UI only, no local data |

### 13.3 Networking
- **Default — LAN:** staff computers reach the admin computer over the hospital's Wi-Fi/Ethernet using its local IP and port (e.g., `http://192.168.1.10:4000`). No internet required for normal operation.
- **Optional — Port forwarding:** for remote access (e.g., owner working from home), the router on the admin's network can forward the API port to the admin computer. Access then uses the public IP or a domain name. HTTPS and a strong admin password are mandatory in this mode.
- **Firewall:** the installer opens only the API port on the admin computer; no other ports are exposed.

### 13.4 What Frontend Computers Do *Not* Have
- No local database
- No local backend
- No background jobs
- No backups (backups are owned by the admin computer)

This guarantees there is **only one place to back up, only one place to update, and only one source of truth**, while still allowing many staff to work at the same time.

### 13.5 Failure Modes
- If the admin computer is off, frontend clients show a clear "Server unreachable — please check with admin" message and offer a retry. They do not silently store data locally.
- If a frontend client loses network mid-action, the in-progress form is preserved in the browser/Electron tab so the user can retry once the connection is back.

---

## 14. Reusability for New Clients (Tenant Reconfiguration)

The product is built **once** and reused for any hospital. There is **no separate codebase per hospital**. When onboarding a new client, only the dynamic configuration is changed — the application binary is identical.

### 14.1 What Changes Per Hospital (Dynamic Elements)

| Area | Item | Where set |
|------|------|-----------|
| Identity | Hospital name, logo, address, phone, email, website, tagline, license number | Hospital Settings (7.3) |
| Currency / Locale | Currency symbol, date format, language | Hospital Settings (7.3) |
| Numbering | Invoice and debit-voucher number prefix and format | Hospital Settings (7.3) |
| Tax | Default tax/VAT % | Hospital Settings (7.3) |
| Operations | Working hours, off-days, appointment slot length, low-stock threshold, expiry-warning window, doctor revisit-window | Hospital Settings (7.3) |
| Branded Footer | Developer credit line text (website + email) printed on every document — **entered one time only during first-time setup, then permanently locked (cannot be updated or deleted by anyone, including admin)** | First-time setup wizard → Hospital Settings (7.3) → consumed by 7.19 |
| Categories | All invoice categories, all expense categories, items, prices, discount rules | Category & Item Management (7.20) — built from scratch by the new hospital |
| Doctors | Doctor list, fees, schedules, revisit policies | Doctor Management (7.5) |
| Lab Tests | Lab test catalog | Lab Module (7.7) |
| Medicines | Medicine master list and suppliers | Pharmacy Module (7.8) |
| Staff | All user accounts and roles | Staff Management (7.2) |
| Permissions | Per-role action permissions | Section 9 / admin Permissions screen |
| Backups | Backup destination, schedule, encryption passphrase | Backup Module (7.18) |

### 14.2 What Does *Not* Change
- The application code, modules, database schema, business rules, scheduled tasks, and UI patterns are identical for every hospital.
- Updating the product means updating one codebase that ships to all installations.

### 14.3 New-Client Onboarding Checklist (Operational)
1. Install the application on the new hospital's admin computer.
2. Run first-time setup wizard: enter hospital identity, upload logo, choose currency and number formats.
3. Set the developer-footer website and email — **this is a one-time, irreversible step**; once the wizard is completed these values are locked forever and cannot be changed, updated, or deleted by any user (including the admin).
4. Define invoice categories and expense categories, with prices and discount rules (Module 7.20). CSV import accelerates this if a starter list is available.
5. Add doctors, fees, and revisit policies.
6. Import or enter the medicine master list and lab test catalog.
7. Create staff accounts and assign roles + permissions.
8. Configure backup destination and schedule.
9. Install the frontend client on each staff computer and point it to the admin computer's address.
10. Train staff (1 hour per role) and go live.

The same product, the same updates, the same support — just different content.

---

## 15. Modules Removed or Consolidated

These changes from the previous (experimental) version are deliberate, in pursuit of a cleaner, more focused product.

| Old Behavior | Change | Reason |
|--------------|--------|--------|
| Public self-registration of users | Removed — only admins create staff | A clinic does not want strangers self-registering |
| OTP-based "Make Admin" via menu | Replaced by Role Assignment in User Management | More structured, safer, auditable |
| Free-text duplicate income entries | Replaced with structured income auto-linked to invoices | Eliminates double-counting and reconciliation errors |
| Single-quantity medicine inventory | Replaced with batch + expiry tracking (FEFO) | Real pharmacies need batch-level visibility |
| Loose patient–invoice linkage | Strict linkage with patient profile timeline | One source of truth per patient |
| Plain-text JWT secrets and email password in code | Moved into encrypted system settings | Basic security hygiene |
| Hard-coded / pre-defined invoice and expense categories | Replaced with the **user-managed Category & Item Management** module (7.20) | One product reused for any hospital; each hospital defines its own categories and discount rules |
| Manual / typeable invoice and voucher numbers | Replaced with **backend-generated, sequential auto-numbers** (with QR code on print) | Eliminates duplicates and human error; supports audit |
| Mobile / SMS verification codes | Replaced with **email-only verification** | Simpler infrastructure, more reliable, no SMS gateway required |
| Fixed expiry-warning window | Replaced with a **user-configurable** expiry window in Hospital Settings | Different hospitals operate with very different stock cycles |
| Fixed-percentage hospital-wide discount | Replaced with **flexible per-category discount rules + automatic distribution** (Module 7.9 §2) | Reflects real practice: medicines are tightly capped, services may be discounted more, and concession amounts vary per patient |
| Two main files (`main.js`, `main-simple.js`) and ad-hoc scripts | Single, well-structured application with admin-server / frontend-client split (Section 13) | Reduces confusion, supports multi-user LAN out of the box |

---

## 16. Cloud Control, Licensing, Offline Support, and Multi-Tenant Architecture

### 16.1 Purpose & Scope

Earlier sections describe the product as a standalone, on-premise application installed on a single admin computer. This section extends that model with a **hybrid cloud-and-local architecture** that enables the product owner (developer / company) to:

- License and bill each hospital as a separate tenant
- Activate, deactivate, and time-bound subscriptions remotely
- Bind each subscription to a specific admin computer (device)
- Push configuration updates (hospital identity, branding, contact info, announcements) without shipping new builds
- Operate many hospitals from a single web-based admin console

The on-premise operational system (patients, billing, pharmacy, etc.) remains **offline-first** and continues to function during internet outages. Only control-plane concerns — identity, licensing, and configuration — are served from the cloud. No operational hospital data ever leaves the local network.

### 16.2 Architectural Layers

The product now consists of two logically separate layers that are synchronized but independently operable.

```
            ┌───────────────────────────────────────────────────────┐
            │                       CLOUD LAYER                     │
            │                                                       │
            │   ┌──────────────────┐        ┌────────────────────┐  │
            │   │ Web Admin Panel  │◀──────▶│   Cloud Backend    │  │
            │   │ (multi-tenant)   │  HTTPS │   (REST / JSON)    │  │
            │   └──────────────────┘        └─────────┬──────────┘  │
            │                                         │             │
            │                               ┌─────────┴──────────┐  │
            │                               │  Cloud Database    │  │
            │                               │  (e.g., Neon DB)   │  │
            │                               │  Tenants, licenses,│  │
            │                               │  config, messages  │  │
            │                               └────────────────────┘  │
            └───────────────────────────────────────┬───────────────┘
                                                    │ HTTPS (periodic sync,
                                                    │ license check-in,
                                                    │ config & message pull)
            ┌───────────────────────────────────────┴───────────────┐
            │                       LOCAL LAYER                     │
            │                                                       │
            │   ┌─────────────────────────────────────────────┐     │
            │   │   ADMIN COMPUTER (Server + UI)              │     │
            │   │   - Desktop Application (Electron)          │     │
            │   │   - Local Backend / Embedded Service        │     │
            │   │   - Local PostgreSQL (operational data)     │     │
            │   │   - Config, license, and message caches     │     │
            │   └──────────────────┬──────────────────────────┘     │
            │                      │ Hospital LAN                   │
            │   ┌──────────────────┴──────────────────────────┐     │
            │   │ Staff Frontend Clients (browser / Electron) │     │
            │   └─────────────────────────────────────────────┘     │
            └───────────────────────────────────────────────────────┘
```

**Local (On-Premise) Layer**
- **Desktop application** — primary clinical and administrative UI for hospital staff
- **Local backend** — lightweight service or embedded logic on the admin computer, running all operational business rules
- **Local PostgreSQL database** — stores all operational data (patients, visits, invoices, payments, pharmacy, labs, accounting, audit log)

**Cloud Layer**
- **Cloud backend API** — REST/JSON service consumed by both the web admin panel and the desktop app
- **Cloud database** (e.g., Neon DB) — stores only control-plane data (tenants, subscriptions, device bindings, cloud-pushed configuration, owner messages)
- **Web-based admin panel** — multi-tenant console used by the product owner (not by hospital staff)

**Separation principle.** The two layers are **logically decoupled**. The local system does not depend on the cloud for day-to-day operational reads and writes. The cloud system does not hold any operational hospital data (no patient records, no invoices, no stock).

### 16.3 Dual Database Design

The system uses **two separate databases** with clearly distinct responsibilities.

| Database | Hosted On | Stores | Read/Write By |
|----------|-----------|--------|----------------|
| **Local PostgreSQL** | Admin computer (on-premise) | Operational data: patients, doctors, appointments, invoices, payments, expenses, pharmacy stock, lab results, audit log | Desktop app, local backend |
| **Cloud Database** | Managed cloud (e.g., Neon DB) | Tenant (hospital) records, subscription state, device bindings, cloud-side hospital configuration, owner messages, announcements | Cloud backend only; desktop app reads via API |

**Local Database — Responsibilities**
- Holds all hospital operations, enforcing offline-first performance
- Source of truth for everything described in Sections 7.1–7.20
- Backed up locally per Section 7.18

**Cloud Database — Responsibilities**
- **Subscription data** — plan, start date, expiry date, status (active / expired / suspended)
- **Hospital configuration** — hospital name, logo, address, phone, email, website, tagline pushed centrally from the admin panel
- **Device binding** — machine fingerprint for the one licensed admin computer per subscription
- **Owner / developer messages** — announcements, reminders, licensing alerts
- **Multi-tenant app records** — per-hospital metadata, contact person, onboarding date, app version telemetry

#### Synchronization Strategy

| Direction | What Flows | When | Transport |
|-----------|-----------|------|-----------|
| Cloud → Local | Hospital config, subscription status, messages | On app startup, every 24h, and on manual refresh | HTTPS pull |
| Local → Cloud | License check-in heartbeat (device ID, app version, last-seen timestamp) | On app startup and every 24h | HTTPS push |
| Desktop App ↔ Local DB | Operational data | Real-time | In-process |

Because the two databases hold **non-overlapping** data, there is no conflict-resolution problem for operational records. Configuration conflicts (e.g., the admin edits the hospital name on the panel while the local cache is stale) are resolved **cloud-wins**: the cloud value always overrides the local cache on the next sync.

### 16.4 Offline-First Configuration Support

The desktop app must work even when the hospital's internet connection is down. All cloud-sourced configuration is **cached locally** the first time it is fetched and refreshed in the background thereafter.

**Cached items**
- Hospital name, logo, address, phone, email, website, tagline
- Developer / company card content
- Latest owner/admin message plus a short message history (last N items)
- License state (status, expiry date, last successful validation timestamp)

**Behavior when offline**
- The login screen, main screen, and all printable documents display the cached values as if the user were online
- The message card shows the last successfully fetched message with a subtle "as of &lt;timestamp&gt;" indicator
- The license is honored if it is still within its validity window (see §16.5)

**Behavior when online**
- A background sync job refreshes configuration on app startup and every 24 hours
- Any change detected on the cloud side replaces the local cache atomically
- Users are never blocked by the sync; it happens silently unless it reports a licensing problem

**Cache storage**
- Configuration values persist in the local PostgreSQL database in a dedicated `cloud_cache` schema (or equivalent key-value store) so they survive app restarts and OS reboots
- Binary assets (logo) are stored on disk with a checksum to avoid redundant downloads

### 16.5 Subscription & Licensing System

The full subscription lifecycle is controlled from the cloud. Hospital staff cannot extend, shorten, or bypass a license from the desktop app.

#### 16.5.1 Licensing Rules
- **One subscription = one main device** — each purchased subscription is bound to exactly one admin computer
- **Device binding is enforced** — the desktop app generates a stable device fingerprint (hardware-derived unique ID) on first activation and reports it to the cloud; subsequent check-ins must match
- **Re-binding requires owner approval** — if the admin computer is replaced, the hospital contacts the owner, who clears the old binding in the admin panel; the app can then activate on the new device

#### 16.5.2 Owner Capabilities (Web Admin Panel)
- Activate a subscription for a hospital
- Deactivate or suspend a subscription
- Set / extend subscription duration (start date, end date)
- Clear or transfer the bound device
- Force an immediate license re-check on the client

#### 16.5.3 Client-Side License Validation
- The desktop app performs a **license check every 24 hours** and on every app start
- A successful check updates the local license cache with status, expiry date, and next-check timestamp
- A failed check (network or rejection) triggers the offline-grace rules below

#### 16.5.4 Offline Grace Period
- If the cloud cannot be reached, the app continues normally for up to **7 days** past the last successful check-in
- From day 3 onward, a non-blocking banner warns the user that license validation is pending
- After the grace window expires, the app enters **restricted mode**: read-only access to existing data, no new billing, no printing of invoices, until a successful cloud check-in occurs

#### 16.5.5 Automatic Expiry
- When the subscription's end date passes, the next cloud check-in returns an "expired" status
- The desktop app shows an expired screen with the owner's contact details and enters restricted mode immediately (no additional grace is applied beyond the operational day in progress)
- No operational data is deleted — on renewal, full access is restored

### 16.6 Multi-Tenant Web Admin Panel

A single web-based admin panel manages every hospital (tenant) that uses the product. It is operated by the developer / owner, not by hospital staff.

**Tenant Model**
- Each hospital is one **tenant** with its own tenant ID
- Tenants are fully isolated in the cloud database (strict tenant scoping on every query)
- A single panel instance serves all tenants

**Admin Capabilities**
- Create, edit, and deactivate tenants (hospitals)
- View all subscriptions with filters (active, expiring soon, expired, suspended)
- Manage each tenant's:
  - Subscription (plan, duration, renewal)
  - Cloud-pushed settings (name, logo, contact info shown on the desktop app login and main screens)
  - Device activation and re-binding
- Send messages / alerts:
  - **Per tenant** — targeted to a specific hospital
  - **Globally** — broadcast to all tenants (e.g., maintenance notice)
- Review each tenant's license check-in history and reported app version
- View aggregate metrics (active tenants, expiring subscriptions, revenue projections)

**Admin Panel Authentication**
- Separate identity system from hospital staff accounts
- Role-based access (owner, support staff) with an audit log of every administrative action

### 16.7 Authentication & Initial Desktop UI

The first screen the hospital user sees after launching the desktop app combines identity and tenant context.

**Layout Requirements**
- **Login form** and **registration form** on the same screen, toggled by a switch/tab
- **Hospital identity block** — hospital name, logo, phone, email, address, tagline, all fetched from the cloud and cached locally (§16.4)
- **Developer / owner card** — company name, website, support email (§16.8)
- **Message card** — latest announcement / licensing message (§16.9)

**Behavior**
- The same screen renders correctly online and offline, using the cached hospital identity
- Registration is restricted to admin-approved users, consistent with Section 15 (no public self-registration)
- Login continues to use local credentials stored in the local database

### 16.8 Developer / Owner Information Card

A dedicated UI card — shown on the login screen and on the main dashboard — displays:

- Developer / company name
- Website and support email
- Short tagline or attribution line

The content is fetched from the cloud on first run and cached locally. Unlike the printable-document footer in Section 14 (which is locked at first-time setup), this card is **centrally editable** by the owner: changes pushed to the cloud appear on every desktop app after the next sync.

### 16.9 Dynamic Message / Notification System

A persistent message card on the main screen surfaces the latest communication from the owner / admin.

**Message Types**
- **Subscription information** — plan name, start date, expiry date, days remaining
- **Alerts** — "expiring soon", "expired", "grace period ending"
- **Custom announcements** — release notes, holiday notices, new-feature highlights

**Delivery Rules**
- Messages are pulled from the cloud on every sync cycle
- The most recent message (and a short history of the last N items) is cached locally for offline display
- Severity levels (info / warning / critical) drive the card's visual styling
- Critical messages (expiry, suspension) are pinned and cannot be dismissed until resolved
- Non-critical messages are dismissible per user; dismiss state is stored locally

### 16.10 Two Backends & Two Frontends — Interaction Model

**Frontends**
1. **Desktop App** — the hospital staff UI (Electron + local backend), shared across LAN-connected staff computers per Section 13
2. **Web Admin Panel** — the owner's multi-tenant console (browser)

**Backends**
1. **Local Backend** — embedded in the desktop app on the admin computer; serves LAN-connected staff frontends described in Section 13
2. **Cloud Backend** — REST/JSON API hosted in the cloud; serves the web admin panel and is consumed by the desktop app for control-plane concerns

#### Data Flow Matrix

| From | To | Purpose | Frequency |
|------|----|---------|-----------|
| Desktop App ↔ Local DB | (same machine) | All real-time operational reads and writes | Continuous |
| Staff Frontends ↔ Local Backend | Hospital LAN | Multi-user operational UI | Continuous |
| Desktop App → Cloud API | HTTPS | License check-in, config pull, message pull | On startup + every 24h |
| Cloud API → Desktop App | HTTPS (response) | License status, config, messages | In response to the pull |
| Web Admin Panel ↔ Cloud API | HTTPS | Full tenant / subscription / config / message control | Continuous while admin is active |
| Cloud API ↔ Cloud DB | Internal | All control-plane persistence | Continuous |

#### Sync Model
- **Pull-only from the desktop app** for configuration and messages — the cloud never initiates an inbound connection to the hospital network
- **Push (heartbeat) from the desktop app** for license check-ins and telemetry (app version, last-seen timestamp)
- **No operational data is ever sent to the cloud** — patient, billing, and clinical records never leave the on-premise database

#### Conflict Handling
- Operational data has a single writer (local DB) → no conflict
- Configuration data is owner-authoritative → cloud value wins on next sync
- License state is cloud-authoritative → cached local state is only valid within the grace window

#### Security Considerations
- Token-based authentication on every cloud API call (short-lived access tokens, long-lived refresh tokens stored in the OS credential store)
- All traffic over HTTPS with strict certificate validation; HTTP is rejected
- Each desktop app signs its heartbeats with a per-device key issued at activation
- The API validates device ID, tenant ID, and token on every request
- Admin panel sessions require strong passwords and optional 2FA

### 16.11 Security & Reliability Considerations

#### 16.11.0 General Principles
- **Local data protection** — the local database is protected by OS file permissions and encrypted backups (§7.18); sensitive configuration (tokens, device keys, DB credentials) is stored in the OS credential store, never in plain text
- **Secure transport** — HTTPS only, with certificate validation enforced; no insecure fallback
- **Token-based authentication** — short-lived access tokens, rotating refresh tokens, revoke-on-deactivation from the admin panel
- **Rate limiting & input validation** — every cloud API endpoint enforces per-tenant rate limits and strict schema validation
- **Intermittent internet tolerance** — all cloud-dependent flows degrade gracefully per §16.4 and §16.5; nothing in the normal operational workflow requires internet
- **Audit trail** — every administrative change in the web panel is logged (who, what, when, before/after); every license state transition is recorded on both sides

#### 16.11.1 Tamper-Resistant License Storage

The local license state must be **cryptographically protected** to prevent a local admin from simply editing the database to extend an expired license.

**Requirements:**
- Every license check-in response from the cloud API is **HMAC-SHA256 signed** using a per-device signing key that is issued only at device activation and stored in the OS credential store (Windows: DPAPI, macOS: Keychain, Linux: system keyring)
- The local app **verifies the signature** before accepting any license state change (expiry date, status, grace-period state)
- If a signature is invalid or missing, the record is **rejected entirely** and triggers read-only mode immediately
- The HMAC key cannot be extracted or modified by the admin without OS-level root/admin privileges and triggering a security event
- Any attempted modification of the license record in the PostgreSQL database without a valid signature is rejected at the application level

**Implementation detail:** The license cache table includes columns `license_state_signature` and `signature_timestamp`; every write to the license table includes a fresh signature or is rejected.

#### 16.11.2 Integrity-Protected Grace Period

The grace period (§16.5.4) cannot be artificially extended by modifying timestamps.

**Requirements:**
- `last_check_in_timestamp` and `grace_period_days_remaining` are stored in an **HMAC-protected format** in the local database (the HMAC is included in the signature from §16.11.1)
- If the app detects that the timestamp has been modified (signature mismatch), it immediately exits grace mode, logs a security event in the audit trail, and enters read-only mode
- The grace period counter is **one-way only**: it decreases with each day that passes; it cannot be reset or increased without a successful cloud check-in
- The app stores the OS system time at the moment of grace activation; if the OS clock is set backward by more than 1 hour, a security alert is triggered and the app forces a cloud re-check immediately

#### 16.11.3 Operational License Validation (Server-Side Enforcement)

The design in §16.4 and §16.5 allows offline operation for 7 days, but critical operations should not rely solely on a cached license state.

**Requirements:**
- The local backend **requires an active license check-in** (successful cloud API call with valid response) at least once every **3 days** for the system to permit creation of new **invoices, payments, and prescriptions**
- Reporting, viewing, and editing of existing records are allowed during the grace period, but **new transactional records cannot be created** if no valid check-in has occurred in 3+ days
- The app maintains a counter: `days_since_last_valid_checkin`
  - Days 0–3: normal operation (silent)
  - Days 3–5: read-only mode warning banner shown; existing records editable but no new invoices/payments/prescriptions
  - Days 5–7: escalated banner with red background; forced cloud re-check on app start (blocks the login screen if it fails)
  - Day 7+: blocked mode; no login until a successful cloud check-in restores the license
- If the admin manually sets the system clock forward to bypass the counter, the app detects this (via timestamps of recent database records) and resets to read-only mode

#### 16.11.4 Immutable Device Binding

Device binding is the root of trust. It cannot be spoofed or modified by a local admin.

**Requirements:**
- Device fingerprint is derived from **OS-level hardware identifiers only**, never from user-editable database fields:
  - **Windows:** Motherboard BIOS UUID (via WMI) + Windows Machine GUID + primary MAC address
  - **macOS:** Hardware UUID + system serial number + primary MAC address
  - **Linux:** DMI system UUID + MAC address
- The fingerprint is computed fresh on every app startup and hashed (SHA-256) to produce a stable `device_id`
- The `device_id` is cached in the **OS credential store** (Windows DPAPI, macOS Keychain, Linux systemd user credential), NOT in the PostgreSQL database
- On every cloud check-in, the current fingerprint is recomputed and transmitted to the cloud; the cloud compares it to the registered device ID from the subscription
- **If the device fingerprint changes** (indicating hardware replacement, VM cloning, OS reinstall on new hardware):
  - The cloud API rejects the check-in with a "device-mismatch" error
  - The desktop app immediately disables access and shows a message: *"This subscription is bound to a different computer. Contact [owner] to re-activate this subscription on this device."*
  - The admin cannot clear or reset this state without owner approval from the web panel
  - Cannot be bypassed by deleting or modifying the database; the error comes from the cloud

#### 16.11.5 Audit Trail for All License Events

Every license state change must be logged immutably.

**Requirements:**
- A dedicated `license_audit_log` table (in addition to the main audit log in Module 7.17) records:
  - **Every cloud check-in attempt** (timestamp, response status, device_id, new expiry if changed)
  - **Every grace-period activation** and day-by-day countdown
  - **Every restricted-mode entry and exit** (reason, whether triggered by expiry or by tampering detection)
  - **Every signature verification failure** or clock-tampering detection
  - **Every failed device fingerprint match**
  - **Device binding changes** (initiated by cloud, with owner approval)
- The log is **write-append only**: no update or delete operations are permitted even by the admin or root user
- The log includes a **sequential counter** to detect if entries are deleted
- The local log is also reported to the cloud on the next successful check-in for owner visibility (aggregated, summarized as: "License validation check-in #N on Y date, status=active, next check required on Z date")
- Audit log table is backed up in the automatic backups (§7.18) so forensics are possible even if the local DB is corrupted

#### 16.11.6 Public License Validation Logic

To enable independent security audits and build trust, the license validation logic must be transparent.

**Requirements:**
- The backend logic for license validation, grace-period countdown, device-fingerprint verification, and signature checking is **NOT minified or obfuscated**; it remains human-readable
- All cryptographic operations use well-known, standard libraries (e.g., Node.js `crypto` module, bcrypt, OpenSSL)
- The PRD and the build documentation explicitly state the cryptographic algorithms used (e.g., "HMAC-SHA256 with per-device keys") so an independent auditor can verify them
- The desktop app and cloud backend make all license-checking APIs public and documented (in a separate API spec) so third parties can write independent validators if they choose
- Obfuscation, if any, is applied **only to non-security-critical UI/presentation code**, never to the license enforcement logic itself

#### 16.11.7 Recovery & Tamper Detection Response

If tampering is detected, the system must respond clearly.

**Requirements:**
- Any signature verification failure, device-mismatch, or clock-tampering detection is:
  - Logged immediately in the audit trail with full context (what failed, when, attempted value)
  - Reported to the cloud on the next check-in so the owner is aware
  - Displayed to the user as a specific, clear error (not a generic "error occurred" message)
- If repeated tampering attempts are detected (e.g., 3+ signature failures in 24 hours), the app enters **emergency read-only mode** and disables all write operations until a successful cloud check-in occurs
- The owner can review the tamper-attempt logs from the web admin panel and decide to:
  - Invalidate the subscription (if they believe the hospital is operating fraudulently)
  - Re-activate it (if they believe it was a false alarm or a legitimate system issue)
  - Contact the hospital admin for an explanation

### 16.12 Scalability Considerations

- The cloud backend and database are designed to support **many hospitals concurrently**
- Tenant isolation is enforced at the query level; onboarding a new hospital does not require schema changes
- Subscription records, device bindings, and messages scale horizontally
- The architecture is compatible with a future SaaS expansion:
  - Optional cloud-hosted reporting rollups (aggregated, non-PHI metrics) per tenant
  - Future read-only mobile dashboards for owners
  - Future tiered plans (Starter / Pro / Enterprise) driven by the same licensing system

The local layer continues to scale per Section 13 (single hospital, LAN-connected staff).

---

## 17. Future Enhancements (Out of Scope)

Captured here so the build team and stakeholders share a common roadmap of "not now, but maybe later."

- E-prescription with drug-interaction checks
- Insurance / Third-Party Administrator (TPA) claim management
- Patient self-service portal (web)
- Doctor app for mobile (iOS / Android)
- Telemedicine module (video consultation)
- Multi-branch support for hospital chains
- Integration with national health ID systems
- AI-assisted summaries for doctor consultation notes
- WhatsApp-based appointment reminders and result delivery
- Bed management board with real-time occupancy

---

## Appendix A — Glossary

| Term | Meaning |
|------|---------|
| **OPD** | Outpatient Department — patients who visit and leave the same day |
| **IPD** | Inpatient Department — patients who are admitted overnight or longer |
| **OT** | Operation Theatre |
| **FEFO** | First Expiry, First Out — pharmacy stock rotation rule |
| **OTP** | One-Time Password used for email/phone verification |
| **RBAC** | Role-Based Access Control |
| **P&L** | Profit and Loss statement |
| **Receivable** | Money owed to the hospital by patients |
| **Payable** | Money owed by the hospital to vendors |
| **Voucher** | A paper or printed document recording a payment, here used for expenses |

---

## Appendix B — Document History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 1.0 | (legacy) | — | Initial experimental build, undocumented |
| 2.0 | 2026-04-22 | Afif Ahmed | Complete rewrite of PRD for the rebuilt, production-ready edition |
| 2.1 | 2026-04-22 | Afif Ahmed | Single-codebase reusability for any hospital; admin-server / frontend-client LAN architecture (Section 13); tenant reconfiguration checklist (Section 14); email-only verification (no SMS); user-configurable expiry-warning window; new **Category & Item Management** module (7.20) replacing fixed categories; auto-generated invoice/voucher numbers with **QR codes**; flexible **per-category discount system with automatic distribution**; doctor fee discount + revisit benefit; standard action vocabulary (Section 11); scheduled/background tasks catalog (Section 12); mandatory developer footer on every printable document. |
| 2.2 | 2026-04-23 | Afif Ahmed | Added **Section 16: Cloud Control, Licensing, Offline Support, and Multi-Tenant Architecture** — hybrid architecture layering a cloud control plane (web admin panel, cloud backend, cloud DB) over the existing offline-first local layer; dual-database design (local PostgreSQL for operations, cloud DB for tenants / subscriptions / config / messages); device-bound licensing with 7-day offline grace; multi-tenant web admin panel; cloud-pushed hospital identity, developer card, and message system cached locally for offline use; pull-only sync with cloud-wins config conflicts and no operational data leaving the on-premise network. Renumbered prior "Future Enhancements" to Section 17. |

---

*End of Document*
