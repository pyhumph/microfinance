import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { Search, Eye, Download } from "lucide-react";
import StatusBadge from "../components/shared/StatusBadge";
import { getLoans, getLoanDetails } from "../components/api/loanApi";

interface Loan {
  loan_id: string;
  member_id: string;
  member_name: string;
  principal_amount: number;
  interest_rate: number;
  total_repayment: number;
  amount_paid: number;
  tol: number;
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
}

interface RepaymentScheduleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  loan: Loan | null;
  schedule: RepaymentSchedule[];
}

function RepaymentScheduleDrawer({ isOpen, onClose, loan, schedule }: RepaymentScheduleDrawerProps) {
  if (!isOpen || !loan) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Repayment Schedule</h2>
            <p className="text-gray-600">
              {loan.member_name} - {loan.loan_id}
            </p>
          </div>
          <Button variant="ghost" onClick={onClose}>
            ×
          </Button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Principal Amount</div>
              <div className="text-lg font-semibold">
                Tsh {loan.principal_amount.toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Total Paid</div>
              <div className="text-lg font-semibold">
                Tsh {loan.amount_paid.toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Remaining</div>
              <div className="text-lg font-semibold">
                Tsh {(loan.total_repayment - loan.amount_paid).toFixed(2)}
              </div>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Week</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Amount Due</TableHead>
                <TableHead>Amount Paid</TableHead>
                <TableHead>Payment Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.map((item) => (
                <TableRow key={item.week_no}>
                  <TableCell className="font-medium">Week {item.week_no}</TableCell>
                  <TableCell>
                    {new Date(item.due_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    Tsh {item.weekly_due.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {item.paid_amount > 0 
                      ? `Tsh ${item.paid_amount.toFixed(2)}` 
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {item.paid_date 
                      ? new Date(item.paid_date).toLocaleDateString()
                      : '-'}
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
  );
}

export default function LoanRecordsPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [filteredLoans, setFilteredLoans] = useState<Loan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<RepaymentSchedule[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Load loans
  useEffect(() => {
    loadLoans();
  }, []);

  // Filter loans based on search and status
  useEffect(() => {
    let filtered = loans;
    
    if (searchTerm) {
      filtered = filtered.filter(loan => 
        loan.loan_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loan.member_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loan.member_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter) {
      filtered = filtered.filter(loan => loan.status === statusFilter);
    }
    
    setFilteredLoans(filtered);
  }, [loans, searchTerm, statusFilter]);

  const loadLoans = async () => {
    try {
      setIsLoading(true);
      const response = await getLoans();
      setLoans(response.data || []);
    } catch (error) {
      console.error("Error loading loans:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRowClick = async (loan: Loan) => {
    try {
      const response = await getLoanDetails(loan.loan_id);
      setSelectedLoan(loan);
      setSelectedSchedule(response.data.repayment_schedules || []);
      setIsDrawerOpen(true);
    } catch (error) {
      console.error("Error loading loan details:", error);
    }
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedLoan(null);
    setSelectedSchedule([]);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'TZS',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Loan Records
            </h1>
            <p className="text-gray-600">
              View and manage all loan records and repayment schedules
            </p>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search by loan ID, member name, or member ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                
                <div className="flex items-end">
                  <Button onClick={loadLoans} disabled={isLoading}>
                    {isLoading ? "Loading..." : "Refresh"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Loans Table */}
          <Card>
            <CardHeader>
              <CardTitle>Loan Records ({filteredLoans.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Loading...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Loan ID</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Principal</TableHead>
                      <TableHead>Interest Rate</TableHead>
                      <TableHead>Amount Paid</TableHead>
                      <TableHead>TOL</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Penalties</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLoans.map((loan) => (
                      <TableRow 
                        key={loan.loan_id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleRowClick(loan)}
                      >
                        <TableCell className="font-medium">
                          {loan.loan_id}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{loan.member_name}</div>
                            <div className="text-sm text-gray-500">{loan.member_id}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatCurrency(loan.principal_amount)}
                        </TableCell>
                        <TableCell>
                          {loan.interest_rate}%
                        </TableCell>
                        <TableCell>
                          {formatCurrency(loan.amount_paid)}
                        </TableCell>
                        <TableCell>
                          {formatCurrency(loan.tol || 0)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={loan.status} />
                        </TableCell>
                        <TableCell>
                          {loan.penalties > 0 ? (
                            <Badge variant="destructive">
                              Tsh {loan.penalties.toFixed(2)}
                            </Badge>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRowClick(loan);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              
              {!isLoading && filteredLoans.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No loans found matching your criteria
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Repayment Schedule Drawer */}
        <RepaymentScheduleDrawer
          isOpen={isDrawerOpen}
          onClose={closeDrawer}
          loan={selectedLoan}
          schedule={selectedSchedule}
        />
      </div>
    </Layout>
  );
} 