import { TooltipProvider } from "../src/components/ui/ToolTip.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Dashboard from "./pages/Dashboard";
import DashboardPage from "./pages/DashboardPage";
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
import SignIn from "./components/auth/SignIn";
import SignUp from "./components/auth/SignUp";

function isAuthenticated() {
  return Boolean(localStorage.getItem("token"));
}

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const location = useLocation();
  if (!isAuthenticated()) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  return children;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ToastProvider>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                isAuthenticated() ? <Navigate to="/dashboard" /> : <SignIn />
              }
            />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/members"
              element={
                <ProtectedRoute>
                  <Members />
                </ProtectedRoute>
              }
            />
            <Route
              path="/groups"
              element={
                <ProtectedRoute>
                  <Groups />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan-calculator"
              element={
                <ProtectedRoute>
                  <LoanCalculator />
                </ProtectedRoute>
              }
            />
            <Route
              path="/forms"
              element={
                <ProtectedRoute>
                  <Forms />
                </ProtectedRoute>
              }
            />
            <Route
              path="/form-review"
              element={
                <ProtectedRoute>
                  <FormReview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/approve-loan"
              element={
                <ProtectedRoute>
                  <ApproveLoan />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan-application"
              element={
                <ProtectedRoute>
                  <LoanApplicationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan-collection"
              element={
                <ProtectedRoute>
                  <LoanCollectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan-records"
              element={
                <ProtectedRoute>
                  <LoanRecordsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan-records/:loanId"
              element={
                <ProtectedRoute>
                  <LoanDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/daily-records"
              element={
                <ProtectedRoute>
                  <DailyRecords />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan-statement"
              element={
                <ProtectedRoute>
                  <LoanStatement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fully-paid-loans"
              element={
                <ProtectedRoute>
                  <FullyPaidLoans />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </TooltipProvider>
    </ToastProvider>
  </QueryClientProvider>
);

export default App;
