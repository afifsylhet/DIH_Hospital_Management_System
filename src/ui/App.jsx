import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { UserProvider, useUser } from "./components/UserContext";

import CustomMenu from "./components/CustomMenu";
import HamburgerButton from "./components/HamburgerButton";
import MobileBackdrop from "./components/MobileBackdrop";

// Pages
import HomePage from "./pages/HomePage";
import RegistrationPage from "./pages/RegistrationPage";
import OTPVerificationPage from "./pages/OTPVerificationPage";
import LoginPage from "./pages/LoginPage";
import RequestResetPasswordPage from "./pages/RequestResetPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AdminDashboard from "./pages/AdminDashboard";
import CurrentUserPage from "./pages/CurrentUserPage";

// Medicines
import MedicineListPage from "./pages/MedicineListPage";
import MedicineDetailPage from "./pages/MedicineDetailPage";
import MedicineForm from "./pages/MedicineForm";
import ExpiredMedicinesPage from "./pages/ExpiredMedicinesPage";

// Incomes & Expenses
import IncomeListPage from "./pages/IncomeListPage";
import IncomeDetailPage from "./pages/IncomeDetailPage";
import ExpenseListPage from "./pages/ExpenseListPage";
import ExpenseDetailPage from "./pages/ExpenseDetailPage";
import CreateExpensePage from "./pages/CreateExpensePage";
import EditExpensePage from "./pages/EditExpensePage";
import DebitVoucherPrintPage from "./pages/DebitVoucherPrintPage";

// Invoices
import InvoiceListPage from "./pages/InvoiceListPage";
import InvoiceDetailPage from "./pages/InvoiceDetailPage";
import InvoiceForm from "./pages/InvoiceForm";
import InvoicePrintPage from "./pages/InvoicePrintPage";

// Patients
import PatientsPage from "./pages/PatientsPage";
import CreatePatientPage from "./pages/CreatePatientPage";
import EditPatientPage from "./pages/EditPatientPage";
import PatientDetailsPage from "./pages/PatientDetailsPage";

// Lab Tests
import LabTestListPage from "./pages/LabTestListPage";
import LabTestCreatePage from "./pages/LabTestCreatePage";
import LabTestEditPage from "./pages/LabTestEditPage";
import LabTestDetailPage from "./pages/LabTestDetailPage";

// Reports
import ProfitAndLosePage from "./pages/ProfitAndLosePage";

// Protected Route Wrapper
const ProtectedRoute = ({ element, adminOnly }) => {
  const { user } = useUser();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;
  return element;
};

// Listen to Electron menu navigation
const NavigationListener = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!window.electronAPI) {
      console.warn("⚠️ electronAPI not available - menu navigation will not work");
      return;
    }

    const handler = (route) => {
      // Strip leading '#' for HashRouter navigation
      const cleanRoute = route.startsWith('#') ? route.slice(1) : route;
      console.log("📩 Navigation from Electron menu:", cleanRoute);
      navigate(cleanRoute);
    };

    console.log("🔧 Setting up Electron menu navigation listener");
    const cleanup = window.electronAPI.onNavigate(handler);

    return () => {
      console.log("🧹 Cleaning up Electron menu navigation listener");
      if (cleanup && typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [navigate]);

  return null;
};

// Listen to Electron menu logout
const LogoutListener = () => {
  const { logout } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!window.electronAPI) {
      console.warn("⚠️ electronAPI not available - menu logout will not work");
      return;
    }

    const handler = () => {
      console.log("📩 Logout from Electron menu");
      logout();
      navigate('/login');
    };

    console.log("🔧 Setting up Electron menu logout listener");
    const cleanup = window.electronAPI.onLogout(handler);

    return () => {
      console.log("🧹 Cleaning up Electron menu logout listener");
      if (cleanup && typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [logout, navigate]);

  return null;
};


const App = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <UserProvider>
      <Router>
        <div className="flex h-screen overflow-hidden">
          {/* Hamburger Button - Only visible on mobile */}
          <HamburgerButton
            isOpen={isMobileMenuOpen}
            onClick={toggleMobileMenu}
          />

          {/* Mobile Backdrop */}
          <MobileBackdrop
            isOpen={isMobileMenuOpen}
            onClick={closeMobileMenu}
          />

          {/* Sidebar Menu */}
          <CustomMenu
            isOpen={isMobileMenuOpen}
            onClose={closeMobileMenu}
          />

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto">
            <NavigationListener />
            <LogoutListener />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/profit-loss"
                element={
                  <ProtectedRoute element={<ProfitAndLosePage />} adminOnly={true} />
                }
              />
              <Route path="/register" element={<RegistrationPage />} />
              <Route path="/verify-otp" element={<OTPVerificationPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/request-reset-password" element={<RequestResetPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Admin */}
              <Route path="/admin" element={<ProtectedRoute element={<AdminDashboard />} />} />

              {/* Medicines */}
              <Route path="/medicines" element={<ProtectedRoute element={<MedicineListPage />} />} />
              <Route path="/medicines/expired" element={<ProtectedRoute element={<ExpiredMedicinesPage />} />} />
              <Route path="/medicines/new" element={<ProtectedRoute element={<MedicineForm />} />} />
              <Route path="/medicines/:id" element={<ProtectedRoute element={<MedicineDetailPage />} />} />
              <Route path="/medicines/edit/:id" element={<ProtectedRoute element={<MedicineForm />} />} />

              {/* Incomes & Expenses */}
              <Route path="/incomes" element={<ProtectedRoute element={<IncomeListPage />} />} />
              <Route path="/incomes/:id" element={<ProtectedRoute element={<IncomeDetailPage />} />} />
              <Route path="/expenses" element={<ProtectedRoute element={<ExpenseListPage />} />} />
              <Route path="/expenses/create" element={<ProtectedRoute element={<CreateExpensePage />} />} />
              <Route path="/expenses/:id" element={<ProtectedRoute element={<ExpenseDetailPage />} />} />
              <Route path="/expenses/:id/edit" element={<ProtectedRoute element={<EditExpensePage />} />} />
              <Route path="/debit-voucher-print/:id" element={<ProtectedRoute element={<DebitVoucherPrintPage />} />} />

              {/* Invoices */}
              <Route path="/invoices" element={<ProtectedRoute element={<InvoiceListPage />} />} />
              <Route path="/billing/new-invoice" element={<ProtectedRoute element={<InvoiceForm />} />} />
              <Route path="/invoices/:id" element={<ProtectedRoute element={<InvoiceDetailPage />} />} />
              <Route path="/invoices/:id/print" element={<ProtectedRoute element={<InvoicePrintPage />} />} />

              {/* Patients */}
              <Route path="/patients" element={<ProtectedRoute element={<PatientsPage />} />} />
              <Route path="/patients/create" element={<ProtectedRoute element={<CreatePatientPage />} />} />
              <Route path="/patients/:id" element={<ProtectedRoute element={<PatientDetailsPage />} />} />
              <Route path="/patients/:id/edit" element={<ProtectedRoute element={<EditPatientPage />} />} />

              {/* Lab Tests */}
              <Route path="/labtests" element={<ProtectedRoute element={<LabTestListPage />} />} />
              <Route path="/labtests/new" element={<ProtectedRoute element={<LabTestCreatePage />} />} />
              <Route path="/labtests/:id" element={<ProtectedRoute element={<LabTestDetailPage />} />} />
              <Route path="/labtests/:id/edit" element={<ProtectedRoute element={<LabTestEditPage />} />} />

              <Route path="/profile" element={<ProtectedRoute element={<CurrentUserPage />} />} />
            </Routes>
          </div>
        </div>
      </Router>
    </UserProvider>
  );
};

export default App;
