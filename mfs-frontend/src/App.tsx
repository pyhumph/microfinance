import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import SignIn from "./components/auth/SignIn";
import SignUp from "./components/auth/SignUp";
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

function PrivateRoute() {
  const token = localStorage.getItem("token");
  return token ? <Outlet /> : <Navigate to="/signin" replace />;
}

function App() {
  const token = localStorage.getItem("token");
  return (
    <Router>
      <Routes>
        {/* Redirect root to dashboard or signin */}
        <Route
          path="/"
          element={<Navigate to={token ? "/dashboard" : "/signin"} replace />}
        />
        {/* Public routes */}
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        {/* Protected routes */}
        <Route element={<PrivateRoute />}>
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
        </Route>
        {/* Default: 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
