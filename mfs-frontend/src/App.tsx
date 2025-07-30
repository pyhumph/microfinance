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

// Check if user is authenticated by checking localStorage and making a request to the server
const checkAuth = async () => {
  try {
    console.log("Checking authentication...");

    // First check if we have a token in localStorage
    const token = localStorage.getItem("accessToken");
    if (!token) {
      console.log("No token found in localStorage");
      return false;
    }

    // Determine the API URL based on the current environment
    const apiUrl =
      window.location.hostname === "localhost"
        ? "/api/auth/check"
        : "http://161.97.122.124:8080/api/auth/check";

    console.log("Making auth check request to:", apiUrl);
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    console.log("Auth check response status:", response.status);
    if (!response.ok) {
      const errorData = await response.json();
      console.log("Auth check error:", errorData);
      // If token is invalid, clear localStorage
      if (response.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
      }
    }
    return response.ok;
  } catch (error) {
    console.error("Auth check failed:", error);
    return false;
  }
};

function PrivateRoute() {
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(
    null,
  );

  React.useEffect(() => {
    checkAuth().then(setIsAuthenticated);
  }, []);

  if (isAuthenticated === null) {
    // Loading state
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/signin" replace />;
}

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* Redirect root to dashboard or signin */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          {/* Public routes */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/adminsu9003571" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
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
    </ToastProvider>
  );
}

export default App;
