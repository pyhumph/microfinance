import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../components/common/Layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import {
  ArrowLeft,
  Download,
  User,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  FileText,
  Phone,
  CreditCard,
  BarChart3,
  Percent,
  Calculator,
} from "lucide-react";
import { getLoanDetails } from "../components/api/loanApi";
import { format } from "date-fns";

interface Loan {
  loan_id: string;
  member_id: string;
  member_name: string;
  member_phone: string;
  principal_amount: number;
  interest_rate: number;
  total_repayment: number;
  processing_fee: number;
  loan_issued_date: string;
  issued_by: string;
  repayment_start_date: string;
  status: string;
  reason: string;
  amount_paid?: number;
  penalties?: number;
  tol?: number;
  completed_date?: string;
  repayment_schedules: Array<{
    week_no: number;
    due_date: string;
    weekly_due: number;
    status: string;
    paid_amount: number;
    paid_date: string | null;
  }>;
}

export default function LoanDetailsPage() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const [loanDetails, setLoanDetails] = useState<Loan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  useEffect(() => {
    if (loanId) {
      loadLoanDetails();
    }
  }, [loanId]);

  const loadLoanDetails = async () => {
    if (!loanId) return;

    setIsLoading(true);
    try {
      const response = await getLoanDetails(loanId);
      console.log("API Response:", response);
      setLoanDetails(response.data);
      setError(null);
    } catch (err) {
      console.error("Error loading loan details:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load loan details",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== 'number') return '';
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "overdue":
        return "bg-red-100 text-red-800 border-red-200";
      case "paid":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const calculateProgress = () => {
    if (!loanDetails) return 0;
    const { total_repayment, amount_paid = 0 } = loanDetails;
    return total_repayment > 0
      ? Math.round((amount_paid / total_repayment) * 100)
      : 0;
  };

  const getRepaymentStats = () => {
    if (!loanDetails)
      return {
        totalPaid: 0,
        totalDue: 0,
        overdue: 0,
        pending: 0,
        completed: 0,
      };

    const schedules = loanDetails.repayment_schedules;
    const totalPaid = schedules.reduce((sum, s) => sum + s.paid_amount, 0);
    const totalDue = schedules.reduce((sum, s) => sum + s.weekly_due, 0);
    const overdue = schedules.filter((s) => s.status === "overdue").length;
    const pending = schedules.filter((s) => s.status === "pending").length;
    const completed = schedules.filter((s) => s.status === "paid").length;

    return { totalPaid, totalDue, overdue, pending, completed };
  };

  if (isLoading) {
    return (
      <Layout userRole={userRole}>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading loan details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout userRole={userRole}>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-500 text-lg mb-4">Error: {error}</p>
            <Button
              onClick={() => navigate("/loan-records")}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Loan Records
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!loanDetails) {
    return (
      <Layout userRole={userRole}>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
          <div className="text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Loan not found</p>
            <Button
              onClick={() => navigate("/loan-records")}
              className="bg-purple-600 hover:bg-purple-700 mt-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Loan Records
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const progress = calculateProgress();
  const stats = getRepaymentStats();

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-6">
              <Button
                variant="ghost"
                onClick={() => navigate("/loan-records")}
                className="hover:bg-purple-100"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Loan Records
              </Button>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Loan Details
                </h1>
                <p className="text-gray-600">
                  {loanDetails.loan_id} - {loanDetails.member_name}
                </p>
              </div>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Download className="h-4 w-4 mr-2" />
                Export Statement
              </Button>
            </div>
          </div>

          {/* Loan Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-600 rounded-lg">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-blue-600 font-medium">
                      Principal Amount
                    </p>
                    <p className="text-2xl font-bold text-blue-900">
                      {formatCurrency(loanDetails.principal_amount)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-600 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-green-600 font-medium">
                      Amount Paid
                    </p>
                    <p className="text-2xl font-bold text-green-900">
                      {formatCurrency(loanDetails.amount_paid || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-600 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-orange-600 font-medium">
                      Progress
                    </p>
                    <p className="text-2xl font-bold text-orange-900">
                      {progress}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-600 rounded-lg">
                    <Percent className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-purple-600 font-medium">
                      Interest Rate
                    </p>
                    <p className="text-2xl font-bold text-purple-900">
                      {loanDetails.interest_rate}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Loan Details and Repayment Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Loan Information */}
            <div className="lg:col-span-1">
              <Card className="h-fit">
                <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600">
                  <CardTitle className="text-white flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Loan Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Loan ID</p>
                        <p className="font-semibold text-gray-900">
                          {loanDetails.loan_id}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Member</p>
                        <p className="font-semibold text-gray-900">
                          {loanDetails.member_name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {loanDetails.member_id}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-semibold text-gray-900">
                          {loanDetails.member_phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Issued Date</p>
                        <p className="font-semibold text-gray-900">
                          {format(
                            new Date(loanDetails.loan_issued_date),
                            "MMM dd, yyyy",
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Repayment Start</p>
                        <p className="font-semibold text-gray-900">
                          {format(
                            new Date(loanDetails.repayment_start_date),
                            "MMM dd, yyyy",
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <User className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Issued By</p>
                        <p className="font-semibold text-gray-900">
                          {loanDetails.issued_by}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Reason</p>
                        <p className="font-semibold text-gray-900">
                          {loanDetails.reason || "Not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <div className="flex items-center gap-3">
                        <BarChart3 className="h-4 w-4 text-purple-600" />
                        <div>
                          <p className="text-sm text-gray-600">Status</p>
                          <Badge
                            className={`${getStatusColor(loanDetails.status)} border`}
                          >
                            {loanDetails.status}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {loanDetails.completed_date && (
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <div>
                          <p className="text-sm text-gray-600">
                            Completed Date
                          </p>
                          <p className="font-semibold text-gray-900">
                            {format(
                              new Date(loanDetails.completed_date),
                              "MMM dd, yyyy",
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Financial Summary */}
              <Card className="mt-6">
                <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Financial Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Principal Amount:</span>
                      <span className="font-semibold">
                        {formatCurrency(loanDetails.principal_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        Interest ({loanDetails.interest_rate}%):
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(
                          loanDetails.principal_amount *
                            (loanDetails.interest_rate / 100),
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Processing Fee:</span>
                      <span className="font-semibold">
                        {formatCurrency(loanDetails.processing_fee)}
                      </span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between">
                        <span className="text-gray-900 font-semibold">
                          Total Repayment:
                        </span>
                        <span className="font-bold text-green-600">
                          {formatCurrency(loanDetails.total_repayment)}
                        </span>
                      </div>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between">
                        <span className="text-gray-900 font-semibold">
                          Amount Paid:
                        </span>
                        <span className="font-bold text-blue-600">
                          {formatCurrency(loanDetails.amount_paid || 0)}
                        </span>
                      </div>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between">
                        <span className="text-gray-900 font-semibold">
                          Remaining:
                        </span>
                        <span className="font-bold text-red-600">
                          {formatCurrency(
                            loanDetails.total_repayment -
                              (loanDetails.amount_paid || 0),
                          )}
                        </span>
                      </div>
                    </div>
                    {(loanDetails.penalties || 0) > 0 && (
                      <div className="border-t pt-2">
                        <div className="flex justify-between">
                          <span className="text-gray-900 font-semibold">
                            Penalties:
                          </span>
                          <span className="font-bold text-red-600">
                            {formatCurrency(loanDetails.penalties || 0)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Repayment Schedule */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600">
                  <CardTitle className="text-white flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Repayment Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {/* Repayment Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">
                        Total Due
                      </p>
                      <p className="text-lg font-bold text-blue-900">
                        {formatCurrency(stats.totalDue)}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-600 font-medium">Paid</p>
                      <p className="text-lg font-bold text-green-900">
                        {formatCurrency(stats.totalPaid)}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <p className="text-sm text-yellow-600 font-medium">
                        Pending
                      </p>
                      <p className="text-lg font-bold text-yellow-900">
                        {stats.pending}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-600 font-medium">
                        Overdue
                      </p>
                      <p className="text-lg font-bold text-red-900">
                        {stats.overdue}
                      </p>
                    </div>
                  </div>

                  {/* Repayment Schedule Table */}
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100">
                          <TableHead className="font-semibold text-gray-700">
                            Week
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            Due Date
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            Amount Due
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            Amount Paid
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            Payment Date
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            Status
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loanDetails.repayment_schedules.map((schedule) => (
                          <TableRow
                            key={schedule.week_no}
                            className="hover:bg-gray-50"
                          >
                            <TableCell className="font-medium">
                              Week {schedule.week_no}
                            </TableCell>
                            <TableCell>
                              {format(
                                new Date(schedule.due_date),
                                "MMM dd, yyyy",
                              )}
                            </TableCell>
                            <TableCell className="font-semibold">
                              {formatCurrency(schedule.weekly_due)}
                            </TableCell>
                            <TableCell>
                              {schedule.paid_amount > 0
                                ? formatCurrency(schedule.paid_amount)
                                : "-"}
                            </TableCell>
                            <TableCell>
                              {schedule.paid_date
                                ? format(
                                    new Date(schedule.paid_date),
                                    "MMM dd, yyyy",
                                  )
                                : "-"}
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={`${getStatusColor(schedule.status)} border`}
                              >
                                {schedule.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

