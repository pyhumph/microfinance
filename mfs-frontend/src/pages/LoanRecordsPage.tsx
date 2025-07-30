import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/common/Layout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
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
  Search,
  Eye,
  DollarSign,
  FileText,
  Filter,
  RefreshCw,
  BarChart3,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import StatusBadge from "../components/shared/StatusBadge";
import { getLoans, deleteLoan } from "../components/api/loanApi";
import { useToast } from "../components/ui/Toast";

interface Loan {
  loan_id: string;
  member_id: string;
  member_name: string;
  principal_amount: number;
  interest_rate: number;
  total_repayment: number;
  amount_paid: number;
  status: string;
  penalties: number;
  issued_date: string;
}

interface RepaymentSchedule {
  week_no: number;
  due_date: string;
  weekly_due: number;
  status: string;
  paid_amount: number;
  paid_date: string | null;
  amount_paid?: number; // allow for backend data
  remaining_balance?: number; // allow for backend data
  payment_type?: string; // Add payment_type
}

interface RepaymentScheduleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  loan: Loan | null;
  schedule: RepaymentSchedule[];
}

const formatCurrency = (amount: number) => {
  if (typeof amount !== "number") return "";
  return Number.isInteger(amount)
    ? `Tsh ${amount.toLocaleString()}`
    : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

function RepaymentScheduleDrawer({
  isOpen,
  onClose,
  loan,
  schedule,
}: RepaymentScheduleDrawerProps) {
  if (!isOpen || !loan) return null;

  // Log the schedule prop for debugging
  console.log("RepaymentScheduleDrawer schedule:", schedule);

  // Ensure we always show 20 weeks, even if schedule is missing or incomplete
  const fullSchedule = Array.from({ length: 20 }, (_, i) => {
    return (
      schedule[i] || {
        week_no: i + 1,
        due_date: "",
        weekly_due: 0,
        status: "pending",
        paid_amount: 0,
        paid_date: null,
      }
    );
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-purple-600 to-indigo-600">
          <div className="text-white">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Repayment Schedule
            </h2>
            <p className="text-purple-100">
              {loan.member_name} - {loan.loan_id}
            </p>
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            ×
          </Button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Loan Info and Financial Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-4 w-4 text-blue-600" />
                <div className="text-sm text-blue-600 font-medium">
                  Principal Amount
                </div>
              </div>
              <div className="text-lg font-bold text-blue-900">
                {formatCurrency(loan.principal_amount)}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div className="text-sm text-green-600 font-medium">
                  Amount Paid
                </div>
              </div>
              <div className="text-lg font-bold text-green-900">
                {formatCurrency(loan.amount_paid)}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-4 w-4 text-orange-600" />
                <div className="text-sm text-orange-600 font-medium">
                  Progress
                </div>
              </div>
              <div className="text-lg font-bold text-orange-900">
                {loan.total_repayment > 0
                  ? Math.round((loan.amount_paid / loan.total_repayment) * 100)
                  : 0}
                %
              </div>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-4 w-4 text-purple-600" />
                <div className="text-sm text-purple-600 font-medium">
                  Interest Rate
                </div>
              </div>
              <div className="text-lg font-bold text-purple-900">
                {loan.interest_rate}%
              </div>
            </div>
          </div>

          {/* Loan Information Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <div className="mb-2 text-sm text-gray-600 font-medium">
                Loan ID
              </div>
              <div className="font-semibold text-gray-900">{loan.loan_id}</div>
            </div>
            <div>
              <div className="mb-2 text-sm text-gray-600 font-medium">
                Member
              </div>
              <div className="font-semibold text-gray-900">
                {loan.member_name}
              </div>
              <div className="text-sm text-gray-500">{loan.member_id}</div>
            </div>
            <div>
              <div className="mb-2 text-sm text-gray-600 font-medium">
                Issued Date
              </div>
              <div className="font-semibold text-gray-900">
                {loan.issued_date}
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm text-gray-600 font-medium">
                Status
              </div>
              <Badge
                className={`border ${loan.status === "active" ? "bg-green-100 text-green-800 border-green-200" : loan.status === "completed" ? "bg-blue-100 text-blue-800 border-blue-200" : loan.status === "overdue" ? "bg-red-100 text-red-800 border-red-200" : "bg-gray-100 text-gray-800 border-gray-200"}`}
              >
                {loan.status}
              </Badge>
            </div>
          </div>

          {/* Repayment Schedule Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {fullSchedule.map((item) => (
                  <TableRow key={item.week_no} className="hover:bg-gray-50">
                    <TableCell className="font-medium">
                      {item.week_no}
                    </TableCell>
                    <TableCell>
                      {item.due_date
                        ? new Date(item.due_date).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(item.weekly_due)}
                    </TableCell>
                    <TableCell>
                      {item.amount_paid != null
                        ? formatCurrency(Number(item.amount_paid))
                        : "-"}
                    </TableCell>
                    <TableCell>
                      {item.remaining_balance != null
                        ? formatCurrency(Number(item.remaining_balance))
                        : ""}
                    </TableCell>
                    <TableCell>{item.payment_type || "-"}</TableCell>
                    <TableCell>
                      {item.paid_date
                        ? new Date(item.paid_date).toLocaleString("en-GB", {
                            timeZone: "Africa/Nairobi",
                          })
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

// Delete Confirmation Modal Component
interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loan: Loan | null;
  confirmationText: string;
  setConfirmationText: (text: string) => void;
  isDeleting: boolean;
}

function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  loan,
  confirmationText,
  setConfirmationText,
  isDeleting,
}: DeleteConfirmationModalProps) {
  if (!isOpen || !loan) return null;

  const isConfirmed = confirmationText === loan.loan_id;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-red-600 to-red-700">
          <div className="text-white">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Delete Loan
            </h2>
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-white hover:bg-white/20"
            disabled={isDeleting}
          >
            ×
          </Button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Confirm Deletion
                </h3>
                <p className="text-gray-600">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <div className="text-sm text-red-800">
                <p className="font-medium mb-2">You are about to delete:</p>
                <div className="space-y-1">
                  <p><span className="font-medium">Loan ID:</span> {loan.loan_id}</p>
                  <p><span className="font-medium">Member:</span> {loan.member_name}</p>
                  <p><span className="font-medium">Principal Amount:</span> {formatCurrency(loan.principal_amount)}</p>
                  <p><span className="font-medium">Status:</span> 
                    <Badge className={`ml-2 ${loan.status === "active" ? "bg-green-100 text-green-800 border-green-200" : loan.status === "completed" ? "bg-blue-100 text-blue-800 border-blue-200" : loan.status === "overdue" ? "bg-red-100 text-red-800 border-red-200" : "bg-gray-100 text-gray-800 border-gray-200"}`}>
                      {loan.status}
                    </Badge>
                  </p>
                  {loan.amount_paid > 0 && (
                    <p><span className="font-medium">Amount Paid:</span> {formatCurrency(loan.amount_paid)}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To confirm deletion, please type the loan ID: <span className="font-bold text-red-600">{loan.loan_id}</span>
              </label>
              <Input
                type="text"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                placeholder="Enter loan ID to confirm"
                className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                disabled={isDeleting}
              />
            </div>

            {confirmationText && !isConfirmed && (
              <div className="text-sm text-red-600 mb-4">
                The entered text does not match the loan ID. Please enter exactly: {loan.loan_id}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={!isConfirmed || isDeleting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Loan
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoanRecordsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [filteredLoans, setFilteredLoans] = useState<Loan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<RepaymentSchedule[]>(
    [],
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Delete confirmation state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [loanToDelete, setLoanToDelete] = useState<Loan | null>(null);
  const [confirmationText, setConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Load loans
  useEffect(() => {
    loadLoans();
  }, []);

  // Filter loans based on search and status
  useEffect(() => {
    let filtered = loans;
    if (searchTerm) {
      filtered = filtered.filter(
        (loan) =>
          loan.loan_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.member_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.member_id.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    if (statusFilter) {
      filtered = filtered.filter((loan) => loan.status === statusFilter);
    }
    setFilteredLoans(filtered);
    setCurrentPage(1); // Reset to first page on filter change
  }, [loans, searchTerm, statusFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLoans = filteredLoans.slice(startIndex, endIndex);

  const loadLoans = async () => {
    try {
      setIsLoading(true);
      const response = await getLoans();
      // Convert string fields to numbers
      const loans = (response.data || []).map((loan: Loan) => ({
        ...loan,
        principal_amount: Number(loan.principal_amount),
        interest_rate: Number(loan.interest_rate),
        total_repayment: Number(loan.total_repayment),
        amount_paid: Number(loan.amount_paid),
        penalties: Number(loan.penalties),
      }));
      setLoans(loans);
    } catch (error) {
      console.error("Error loading loans:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // handleRowClick is not used, so remove it

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedLoan(null);
    setSelectedSchedule([]);
  };

  const handleViewDetails = (loanId: string) => {
    navigate(`/loan-records/${loanId}`);
  };

  const handleDeleteLoan = (loan: Loan) => {
    // Check if the loan has any payments made
    if (loan.amount_paid > 0) {
      toast({
        title: "Warning",
        description: `This loan has ${formatCurrency(loan.amount_paid)} in payments. Deleting it will remove all payment records.`,
        variant: "destructive",
      });
    }
    
    setLoanToDelete(loan);
    setConfirmationText("");
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!loanToDelete || confirmationText !== loanToDelete.loan_id) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteLoan(loanToDelete.loan_id);
      
      // Remove the loan from the local state
      setLoans(prevLoans => prevLoans.filter(loan => loan.loan_id !== loanToDelete.loan_id));
      
      // Close modal and reset state
      setIsDeleteModalOpen(false);
      setLoanToDelete(null);
      setConfirmationText("");
      
      // Show success message
      toast({
        title: "Loan Deleted Successfully",
        description: `Loan ${loanToDelete.loan_id} has been permanently deleted.`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error deleting loan:", error);
      // Show error message
      toast({
        title: "Delete Failed",
        description: "Failed to delete the loan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCloseDeleteModal = () => {
    if (!isDeleting) {
      setIsDeleteModalOpen(false);
      setLoanToDelete(null);
      setConfirmationText("");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "overdue":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getTotalStats = () => {
    const totalLoans = loans.length;
    const activeLoans = loans.filter((loan) => loan.status === "active").length;
    const completedLoans = loans.filter(
      (loan) => loan.status === "completed",
    ).length;
    const totalAmount = loans.reduce(
      (sum, loan) =>
        sum +
        loan.principal_amount +
        (loan.principal_amount * loan.interest_rate) / 100,
      0,
    );
    // Sum all amount_paid from all loans
    const totalPaid = loans.reduce(
      (sum, loan) => sum + (loan.amount_paid || 0),
      0,
    );
    return { totalLoans, activeLoans, completedLoans, totalAmount, totalPaid };
  };

  const stats = getTotalStats();

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              {/* <div className="p-3 bg-gray-400 rounded-xl"> */}
              {/*   <BarChart3 className="h-8 w-8 text-white" /> */}
              {/* </div> */}
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Loan Records
                </h1>
                <p className="text-gray-600 text-lg">
                  View and manage all loan records and repayment schedules
                </p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg">
                  {/* <CreditCard className="h-6 w-6 text-white" /> */}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Loans</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalLoans}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg">
                  {/* <CheckCircle className="h-6 w-6 text-white" /> */}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Active Loans</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.activeLoans}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg">
                  {/* <DollarSign className="h-6 w-6 text-white" /> */}
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    Total OutStanding Amount
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats.totalAmount)}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg">
                  {/* <TrendingUp className="h-6 w-6 text-white" /> */}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Amount Paid</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats.totalPaid)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-6">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 rounded-t-2xl">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-600" />
                Filters
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-gray-500" />
                    Search
                  </div>
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by loan ID, member name, or member ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    Status
                  </div>
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:border-purple-500 focus:ring-purple-500"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={loadLoans}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-800 text-white px-6 py-3 rounded-xl flex items-center gap-2"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                  />
                  {isLoading ? "Loading..." : "Refresh"}
                </Button>
              </div>
            </div>
          </div>

          {/* Loans Table */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-x-auto">
            <div className="bg-gray-400 px-6 py-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Loan Records ({filteredLoans.length})
              </h3>
            </div>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                <p className="text-gray-500 mt-4">Loading loan records...</p>
              </div>
            ) : (
              <div className="min-w-[700px] sm:min-w-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <TableHead className="font-semibold text-gray-700">
                        Loan ID
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Member
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Principal
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Interest Rate
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Amount Paid
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        TOL
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Status
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Penalties
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentLoans.map((loan) => (
                      <TableRow
                        key={loan.loan_id}
                        className="hover:bg-gray-50 transition-colors"
                        /* onClick={() => handleRowClick(loan)} */
                      >
                        <TableCell className="font-medium text-purple-600">
                          {loan.loan_id}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">
                              {loan.member_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {loan.member_id}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(loan.principal_amount)}
                        </TableCell>
                        <TableCell>
                          <span className="text-orange-600 font-medium">
                            {loan.interest_rate}%
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-green-600 font-semibold">
                            {formatCurrency(loan.amount_paid)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-blue-600 font-semibold">
                            {formatCurrency(loan.total_repayment)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={`${getStatusColor(loan.status)} border`}
                          >
                            {loan.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {loan.penalties > 0 ? (
                            <Badge variant="destructive" className="border">
                              {formatCurrency(loan.penalties)}
                            </Badge>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {/* <Button */}
                            {/*   variant="ghost" */}
                            {/*   size="sm" */}
                            {/*   onClick={(e) => { */}
                            {/*     e.stopPropagation(); */}
                            {/*     handleRowClick(loan); */}
                            {/*   }} */}
                            {/*   className="cursor-pointer hover:bg-purple-50 text-purple-600" */}
                            {/*   title="Quick View" */}
                            {/* > */}
                            {/*   <Eye className="h-4 w-4" /> */}
                            {/* </Button> */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDetails(loan.loan_id);
                              }}
                              className="cursor-pointer hover:bg-green-50 text-green-600"
                              title="View Full Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteLoan(loan);
                              }}
                              className="cursor-pointer hover:bg-red-50 text-red-600"
                              title="Delete Loan"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {!isLoading && filteredLoans.length > itemsPerPage && (
              <div className="px-2 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(endIndex, filteredLoans.length)} of{" "}
                  {filteredLoans.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {!isLoading && filteredLoans.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <FileText className="h-16 w-16 mx-auto" />
                </div>
                <p className="text-gray-500 text-lg">
                  No loans found matching your criteria
                </p>
                <p className="text-gray-400">
                  Try adjusting your search or filters
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Repayment Schedule Drawer */}
        <RepaymentScheduleDrawer
          isOpen={isDrawerOpen}
          onClose={closeDrawer}
          loan={selectedLoan}
          schedule={selectedSchedule}
        />

        {/* Delete Confirmation Modal */}
        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseDeleteModal}
          onConfirm={handleConfirmDelete}
          loan={loanToDelete}
          confirmationText={confirmationText}
          setConfirmationText={setConfirmationText}
          isDeleting={isDeleting}
        />
      </div>
    </Layout>
  );
}
