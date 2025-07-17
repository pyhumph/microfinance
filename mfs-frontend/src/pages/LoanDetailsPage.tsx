import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../components/lib/utils";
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
import { AlertTriangle, ArrowLeft, Download, FileText } from "lucide-react";
import { format } from "date-fns";

interface RepaymentRow {
  week_number: number;
  due_date: string;
  amount_due: number;
  amount_paid: number;
  remaining_amount: number;
  status: string;
  payment_type?: string;
  paid_date?: string;
  penalty?: number;
}

export default function LoanDetailsPage() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState<RepaymentRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  useEffect(() => {
    if (loanId) {
      fetchSchedule();
    }
    // eslint-disable-next-line
  }, [loanId]);

  const fetchSchedule = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/api/loans/${loanId}/repayment-schedule`);
      const data = res.data;
      if (data.success) {
        setSchedule(data.data);
        setError(null);
      } else {
        setError(data.message || "Failed to fetch schedule");
      }
    } catch (err) {
      setError("Failed to fetch schedule");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== "number") return "";
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-GB");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            Paid
          </Badge>
        );
      case "overdue":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            Overdue
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            Pending
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Layout userRole={userRole}>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading repayment schedule...</p>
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
                  Repayment Schedule
                </h1>
                <p className="text-gray-600">Loan ID: {loanId}</p>
              </div>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Download className="h-4 w-4 mr-2" />
                Export Statement
              </Button>
            </div>
          </div>

          {/* Repayment Schedule Table Only */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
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
                      Remaining Amount
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Payment Type
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Paid Time (EAT)
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Status
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Penalty
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedule.map((row) => {
                    // Use paid_amount if available, else amount_paid
                    const paid =
                      row.amount_paid != null ? Number(row.amount_paid) : null;
                    const remaining =
                      row.remaining_amount != null
                        ? Number(row.remaining_amount)
                        : null;
                    return (
                      <TableRow key={row.week_number}>
                        <TableCell className="text-center">
                          {row.week_number}
                        </TableCell>
                        <TableCell className="text-center">
                          {formatDate(row.due_date)}
                        </TableCell>
                        <TableCell className="text-center">
                          {formatCurrency(row.amount_due)}
                        </TableCell>
                        <TableCell className="text-center">
                          {paid != null ? formatCurrency(paid) : "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {remaining != null ? formatCurrency(remaining) : ""}
                        </TableCell>
                        <TableCell className="text-center">
                          {row.payment_type || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {row.paid_date
                            ? new Date(row.paid_date).toLocaleString("en-GB", { timeZone: "Africa/Nairobi" })
                            : "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          {getStatusBadge(row.status)}
                        </TableCell>
                        <TableCell className="text-center">
                          {row.penalty && row.penalty > 0 ? formatCurrency(row.penalty) : "-"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
