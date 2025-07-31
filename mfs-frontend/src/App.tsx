import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import SignIn from "./components/auth/SignIn";
import SignUp from "./components/auth/SignUp";
import ForgotPassword from "./components/auth/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import LoanCalculator from "./pages/LoanCalculator";
import Forms from "./pages/Forms.tsx";
import FormReview from "./pages/FormReview";
import ApproveLoan from "./pages/ApproveLoan";
import LoanApplicationPage from "./pages/LoanApplicationPage";
import LoanCollection from "./pages/LoanCollection";
import LoanCollectionPage from "./pages/LoanCollectionPage";
import LoanRecordsPage from "./pages/LoanRecordsPage";
import LoanDetailsPage from "./pages/LoanDetailsPage";
import DailyRecords from "./pages/DailyRecords";
import LoanStatement from "./pages/LoanStatement";
import FullyPaidLoans from "./pages/FullyPaidLoans";
import NotFound from "./pages/NotFound";
import "./index.css";
import { ToastProvider } from "./components/ui/Toast.tsx";
import Groups from "./pages/Groups.tsx";
import VerifyEmail from "./pages/VerifyEmail";

// Report pages
import Income from "./pages/reports/Income";
import Expenses from "./pages/reports/Expenses";
import ProfitLoss from "./pages/reports/ProfitLoss";
import ExpectedCollection from "./pages/reports/ExpectedCollection";
import TotalCollection from "./pages/reports/TotalCollection";
import WeekDaysSheet from "./pages/reports/WeekDaysSheet";

// Settings pages
import Profile from "./pages/settings/Profile";
import Email from "./pages/settings/Email";
import ProfilePicture from "./pages/settings/ProfilePicture";

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Public routes */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/adminsu9003571" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          
          {/* Protected routes - Layout handles authentication */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/members" element={<Members />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/loan-calculator" element={<LoanCalculator />} />
          <Route path="/forms" element={<Forms />} />
          <Route path="/form-review" element={<FormReview />} />
          <Route path="/approve-loan" element={<ApproveLoan />} />
          <Route path="/loan-application" element={<LoanApplicationPage />} />
          <Route path="/loan-collection" element={<LoanCollectionPage />} />
          <Route path="/loan-records" element={<LoanRecordsPage />} />
          <Route path="/loan-records/:loanId" element={<LoanDetailsPage />} />
          <Route path="/daily-records" element={<DailyRecords />} />
          <Route path="/loan-statement" element={<LoanStatement />} />
          <Route path="/fully-paid-loans" element={<FullyPaidLoans />} />
          
          {/* Report routes */}
          <Route path="/reports/income" element={<Income />} />
          <Route path="/reports/expenses" element={<Expenses />} />
          <Route path="/reports/profit-loss" element={<ProfitLoss />} />
          <Route path="/reports/expected-collection" element={<ExpectedCollection />} />
          <Route path="/reports/total-collection" element={<TotalCollection />} />
          <Route path="/reports/week-days-sheet" element={<WeekDaysSheet />} />
          
          {/* Settings routes */}
          <Route path="/settings/profile" element={<Profile />} />
          <Route path="/settings/email" element={<Email />} />
          <Route path="/settings/profile-picture" element={<ProfilePicture />} />
          
          {/* Default: 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
