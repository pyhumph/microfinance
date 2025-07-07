import { TooltipProvider } from "../src/components/ui/ToolTip.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import RegisterMember from "./pages/RegisterMember";
import LoanCalculator from "./pages/LoanCalculator";
import FormManagement from "./pages/FormManagement";
import FormReview from "./pages/FormReview";
import ApproveLoan from "./pages/ApproveLoan";
import LoanCollection from "./pages/LoanCollection";
import DailyRecords from "./pages/DailyRecords";
import LoanStatement from "./pages/LoanStatement";
import FullyPaidLoans from "./pages/FullyPaidLoans";
import NotFound from "./pages/NotFound";
import "./index.css";
import { ToastProvider } from "./components/ui/Toast.tsx";
import GroupManagement from "./pages/Groups.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ToastProvider>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            {/* <Route path="/login" element={<Login />} /> */}
            <Route
              path="/"
              element={
                // <ProtectedRoute>
                <Dashboard />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/register-member"
              element={
                // <ProtectedRoute>
                <RegisterMember />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/groups"
              element={
                // <ProtectedRoute>
                <GroupManagement />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/loan-calculator"
              element={
                // <ProtectedRoute>
                <LoanCalculator />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/form-management"
              element={
                // <ProtectedRoute>
                <FormManagement />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/form-review"
              element={
                // <ProtectedRoute requiredRoles={["admin"]}>
                <FormReview />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/approve-loan"
              element={
                // <ProtectedRoute requiredRoles={["admin"]}>
                <ApproveLoan />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/loan-collection"
              element={
                // <ProtectedRoute>
                <LoanCollection />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/daily-records"
              element={
                // <ProtectedRoute>
                <DailyRecords />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/loan-records"
              element={
                // <ProtectedRoute>
                <LoanStatement />
                // </ProtectedRoute>
              }
            />
            <Route
              path="/fully-paid-loans"
              element={
                // <ProtectedRoute>
                <FullyPaidLoans />
                // </ProtectedRoute>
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
