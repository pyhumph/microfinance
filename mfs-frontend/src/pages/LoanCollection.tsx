import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { useLoans } from "../components/hooks/useLoans";
import {
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";

  Search,
  Eye,
  Download,
  CreditCard,
  User,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  MapPin,
  Phone,
  FileText,
} from "lucide-react";

const LoanCollection = () => {
  const { collectPayment, getLoanDetails } = useLoans();
  const [payments, setPayments] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const userRole = getUserRole() || "loan-officer";
  const currentUser = JSON.parse(getUser() || "{}");

  const [paymentData, setPaymentData] = useState({
    loan_number: "",
    week_number: "",
    amount: "",
    collectionDate: new Date().toISOString().split("T")[0],
    collector_id: currentUser.id || "Sarah",
    collector_name: currentUser.name || "",
  });

  const handleLoanNumberChange = async (e) => {
    const loanNumber = e.target.value;
    setPaymentData((prev) => ({ ...prev, loan_number: loanNumber }));

    if (loanNumber) {
      try {
        setIsLoading(true);
        const loanDetails = await getLoanDetails(loanNumber);
        if (loanDetails) {
          setSelectedLoan(loanDetails.loan);
          setPayments(loanDetails.payment_records);
          setError(null);
        } else {
          setSelectedLoan(null);
          setPayments([]);
          setError("Loan not found");
        }
      } catch (err) {
        setSelectedLoan(null);
        setPayments([]);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    } else {
      setSelectedLoan(null);
      setPayments([]);
    }
  };

  const handleRecordPayment = async () => {
    if (
      !paymentData.loan_number ||
      !paymentData.week_number ||
      !paymentData.amount
    ) {
      setError("Please fill all required fields");
      return;
    }

    try {
      setIsLoading(true);
      await collectPayment({
        loan_id: selectedLoan.id,
        week_number: parseInt(paymentData.week_number),
        amount_paid: parseFloat(paymentData.amount),
        payment_date: paymentData.collectionDate,
        collector_id: paymentData.collector_id,
        collector_name: paymentData.collector_name,
      });

      // Refresh the data
      const updatedDetails = await getLoanDetails(paymentData.loan_number);
      setSelectedLoan(updatedDetails.loan);
      setPayments(updatedDetails.payment_records);

      // Reset form
      setPaymentData((prev) => ({
        ...prev,
        week_number: "",
        amount: "",
        collectionDate: new Date().toISOString().split("T")[0],
      }));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 border-green-200";
      case "overdue":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== "number") return "";
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl">
                <DollarSign className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Loan Payment Collection
                </h1>
                <p className="text-gray-600 text-lg">
                  Record and track loan payments efficiently
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Payment Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Record Payment
                  </h2>
                </div>
                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label
                        htmlFor="loan_number"
                        className="text-sm font-medium text-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-green-600" />
                          Loan Number *
                        </div>
                      </Label>
                      <Input
                        id="loan_number"
                        value={paymentData.loan_number}
                        onChange={handleLoanNumberChange}
                        placeholder="Enter loan number"
                        disabled={isLoading}
                        className="border-gray-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="week_number"
                        className="text-sm font-medium text-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          Week Number *
                        </div>
                      </Label>
                      <Input
                        id="week_number"
                        type="number"
                        min="1"
                        max={selectedLoan?.duration_weeks || "20"}
                        value={paymentData.week_number}
                        onChange={(e) =>
                          setPaymentData((prev) => ({
                            ...prev,
                            week_number: e.target.value,
                          }))
                        }
                        placeholder="1-20"
                        disabled={isLoading || !selectedLoan}
                        className="border-gray-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="amount"
                        className="text-sm font-medium text-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          Amount *
                        </div>
                      </Label>
                      <Input
                        id="amount"
                        type="number"
                        value={paymentData.amount}
                        onChange={(e) =>
                          setPaymentData((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }))
                        }
                        placeholder="0.00"
                        disabled={isLoading || !selectedLoan}
                        className="border-gray-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="collectionDate"
                        className="text-sm font-medium text-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-purple-600" />
                          Collection Date *
                        </div>
                      </Label>
                      <Input
                        id="collectionDate"
                        type="date"
                        value={paymentData.collectionDate}
                        onChange={(e) =>
                          setPaymentData((prev) => ({
                            ...prev,
                            collectionDate: e.target.value,
                          }))
                        }
                        disabled={isLoading}
                        className="border-gray-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="collector_name"
                        className="text-sm font-medium text-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-indigo-600" />
                          Collected By
                        </div>
                      </Label>
                      <Input
                        id="collector_name"
                        value={paymentData.collector_name}
                        onChange={(e) =>
                          setPaymentData((prev) => ({
                            ...prev,
                            collector_name: e.target.value,
                          }))
                        }
                        disabled={isLoading}
                        className="border-gray-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Button
                      onClick={handleRecordPayment}
                      disabled={isLoading || !selectedLoan}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      {isLoading ? "Processing..." : "Record Payment"}
                    </Button>
                  </div>
                </CardContent>
              </div>
            </div>

            {/* Right Column - Loan Details */}
            <div className="space-y-6">
              {selectedLoan && (
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Loan Details
                    </h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Loan Number</span>
                      <span className="font-semibold text-gray-900">
                        {selectedLoan.loan_number}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-blue-600">Member ID</span>
                      <span className="font-semibold text-blue-900">
                        {selectedLoan.member_id}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-green-600">Member Name</span>
                      <span className="font-semibold text-green-900">
                        {selectedLoan.member_name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                      <span className="text-purple-600">Principal Amount</span>
                      <span className="font-semibold text-purple-900">
                        {formatCurrency(selectedLoan.principal_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <span className="text-orange-600">Total Paid</span>
                      <span className="font-semibold text-orange-900">
                        {formatCurrency(selectedLoan.amount_paid || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg border-2 border-red-200">
                      <span className="text-red-700 font-semibold">
                        Remaining
                      </span>
                      <span className="font-bold text-red-900 text-lg">
                        {formatCurrency(
                          (selectedLoan.total_repayment || 0) -
                            (selectedLoan.amount_paid || 0),
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Payment Stats
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Payments</span>
                    <span className="font-semibold text-gray-900">
                      {payments.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Paid Weeks</span>
                    <span className="font-semibold text-green-600">
                      {payments.filter((p) => p.status === "paid").length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Pending Weeks</span>
                    <span className="font-semibold text-orange-600">
                      {payments.filter((p) => p.status === "pending").length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Overdue Weeks</span>
                    <span className="font-semibold text-red-600">
                      {payments.filter((p) => p.status === "overdue").length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History */}
          {selectedLoan && (
            <div className="mt-8">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4">
                  <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Payment History for {selectedLoan.loan_number}
                  </h3>
                </div>
                <CardContent className="p-6">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="font-semibold">Week</TableHead>
                        <TableHead className="font-semibold">
                          Due Date
                        </TableHead>
                        <TableHead className="font-semibold">
                          Amount Due
                        </TableHead>
                        <TableHead className="font-semibold">
                          Amount Paid
                        </TableHead>
                        <TableHead className="font-semibold">
                          Payment Date
                        </TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">
                          Collected By
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.length > 0 ? (
                        payments.map((payment) => (
                          <TableRow
                            key={payment.id}
                            className="hover:bg-gray-50"
                          >
                            <TableCell className="font-medium">
                              Week {payment.week_number}
                            </TableCell>
                            <TableCell>
                              {new Date(payment.due_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="font-semibold">
                              {formatCurrency(payment.amount_due)}
                            </TableCell>
                            <TableCell>
                              {payment.amount_paid > 0
                                ? formatCurrency(payment.amount_paid)
                                : "-"}
                            </TableCell>
                            <TableCell>
                              {payment.payment_date
                                ? new Date(
                                    payment.payment_date,
                                  ).toLocaleDateString()
                                : "-"}
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={`${getStatusColor(payment.status)} border`}
                              >
                                {payment.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {payment.collector_name || "-"}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="text-center py-8 text-gray-500"
                          >
                            No payment records found for this loan
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default LoanCollection;

