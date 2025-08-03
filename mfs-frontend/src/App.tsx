import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import { initializeFromLocalStorage } from "./utils/cookieUtils";
import Layout from "./components/common/Layout";
import Dashboard from "./pages/Dashboard";
import Forms from "./pages/Forms";
import Members from "./pages/Members";
import Groups from "./pages/Groups";
import LoanApplicationPage from "./pages/LoanApplicationPage";
import LoanDetailsPage from "./pages/LoanDetailsPage";
import LoanRecordsPage from "./pages/LoanRecordsPage";
import LoanCollectionPage from "./pages/LoanCollectionPage";
import RepaymentSchedulePage from "./pages/RepaymentSchedulePage";
import ApproveLoan from "./pages/ApproveLoan";
import FormReview from "./pages/FormReview";
import FullyPaidLoans from "./pages/FullyPaidLoans";
import DailyRecords from "./pages/DailyRecords";
import LoanStatement from "./pages/LoanStatement";
import LoanCalculator from "./pages/LoanCalculator";
import SignIn from "./components/auth/SignIn";
import SignUp from "./components/auth/SignUp";
import ForgotPassword from "./components/auth/ForgotPassword";
import VerifyEmail from "./pages/VerifyEmail";
import NotFound from "./pages/NotFound";
import ErrorBoundary from "./components/common/ErrorBoundary";
import "./index.css";

// Reports
import Income from "./pages/reports/Income";
import Expenses from "./pages/reports/Expenses";
import ProfitLoss from "./pages/reports/ProfitLoss";
import ExpectedCollection from "./pages/reports/ExpectedCollection";
import OverduePayments from "./pages/reports/OverduePayments";
import LoanApplications from "./pages/reports/LoanApplications";
import FormsReport from "./pages/reports/FormsReport";
import LoansGivenOut from "./pages/reports/LoansGivenOut";
import TotalCollection from "./pages/reports/TotalCollection";
import WeekDaysSheet from "./pages/reports/WeekDaysSheet";

// Settings
import Settings from "./pages/settings/Settings";
import Profile from "./pages/settings/Profile";
import ProfilePicture from "./pages/settings/ProfilePicture";
import Email from "./pages/settings/Email";

// Layout wrapper component
const LayoutWrapper = () => (
  <Layout>
    <Outlet />
  </Layout>
);

function App() {
  // Initialize cookie migration from localStorage on app start
  useEffect(() => {
    initializeFromLocalStorage();
  }, []);

  return (
    <Router>
      <ErrorBoundary>
        <Routes>
          {/* Auth Routes */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Protected Routes */}
          <Route path="/" element={<LayoutWrapper />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="forms" element={<Forms />} />
            <Route path="members" element={<Members />} />
            <Route path="groups" element={<Groups />} />
            <Route path="loan-application" element={<LoanApplicationPage />} />
            <Route path="loan-details/:id" element={<LoanDetailsPage />} />
            <Route path="loan-records" element={<LoanRecordsPage />} />
            <Route path="loan-collection" element={<LoanCollectionPage />} />
            <Route path="loan-calculator" element={<LoanCalculator />} />
            <Route path="repayment-schedule/:id" element={<RepaymentSchedulePage />} />
            <Route path="approve-loan/:id" element={<ApproveLoan />} />
            <Route path="form-review/:id" element={<FormReview />} />
            <Route path="fully-paid-loans" element={<FullyPaidLoans />} />
            <Route path="daily-records" element={<DailyRecords />} />
            <Route path="loan-statement/:id" element={<LoanStatement />} />

            {/* Reports Routes */}
            <Route path="reports/income" element={<Income />} />
            <Route path="reports/expenses" element={<Expenses />} />
            <Route path="reports/profit-loss" element={<ProfitLoss />} />
            <Route path="reports/expected-collection" element={<ExpectedCollection />} />
            <Route path="reports/overdue-payments" element={<OverduePayments />} />
            <Route path="reports/loan-applications" element={<LoanApplications />} />
            <Route path="reports/forms" element={<FormsReport />} />
            <Route path="reports/loans-given-out" element={<LoansGivenOut />} />
            <Route path="reports/total-collection" element={<TotalCollection />} />
            <Route path="reports/week-days-sheet" element={<WeekDaysSheet />} />

            {/* Settings Routes */}
            <Route path="settings" element={<Settings />} />
            <Route path="settings/profile" element={<Profile />} />
            <Route path="settings/profile-picture" element={<ProfilePicture />} />
            <Route path="settings/email" element={<Email />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
