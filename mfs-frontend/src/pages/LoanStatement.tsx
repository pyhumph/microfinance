import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Download, Search } from 'lucide-react';
import { fetchLoanStatements, fetchLoanStatementDetail } from '../components/api/lStatementApi';
import type { Loan, LoanStatement } from '../components/types';
import { format } from 'date-fns';


const LoanStatement = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loanStatement, setLoanStatement] = useState<LoanStatement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    year: '',
    search: ''
  });
  
  const { loanId } = useParams();
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole') || 'loan-officer';

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        if (loanId) {
          const statement = await fetchLoanStatementDetail(Number(loanId));
          setLoanStatement(statement);
        } else {
          const loanStatements = await fetchLoanStatements();
          setLoans(loanStatements);
        }
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [loanId]);

  const filteredLoans = loans.filter(loan => {
    const matchesStatus = filters.status ? loan.status === filters.status : true;
    const matchesYear = filters.year ? loan.disbursed_date.includes(filters.year) : true;
    const matchesSearch = filters.search 
      ? loan.member_name.toLowerCase().includes(filters.search.toLowerCase()) || 
        loan.loan_number.toLowerCase().includes(filters.search.toLowerCase())
      : true;
    
    return matchesStatus && matchesYear && matchesSearch;
  });

  const getStatusColor = (status: string, dueDate?: string) => {
    switch (status) {
      case 'paid': 
        return 'bg-green-100 text-green-800';
      case 'overdue': 
        return 'bg-red-100 text-red-800';
      case 'pending':
        // Check if dueDate is provided and if it's in the past
        if (dueDate && new Date(dueDate) < new Date()) {
          return 'bg-yellow-100 text-yellow-800';
        }
        return 'bg-blue-100 text-blue-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLoanClick = (loanNumber: string) => {
    navigate(`/loan-statements/${loanNumber}`);
  };

  const handleBackToList = () => {
    navigate('/loan-statements');
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  const formatCurrency = (amount: number) => {
    if (typeof amount !== 'number') return '';
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        {loanId && loanStatement ? (
          <>
            <Button variant="ghost" className="mb-4" onClick={handleBackToList}>
              ← Back to loan list
            </Button>

            <Card>
              <CardHeader>
                <CardTitle>
                  Loan Statement for {loanStatement.loan.member_name} - {loanStatement.loan.loan_number}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Member ID</p>
                    <p className="text-lg font-semibold">{loanStatement.loan.member_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Loan Number</p>
                    <p className="text-lg font-semibold">{loanStatement.loan.loan_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Principal Amount</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(loanStatement.loan.principal_amount)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Disbursed Date</p>
                    <p className="text-lg font-semibold">
                      {format(new Date(loanStatement.loan.disbursed_date), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <Badge className={getStatusColor(loanStatement.loan.status)}>
                      {loanStatement.loan.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-lg font-semibold">
                      {loanStatement.loan.duration_weeks} weeks
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Weekly Payment</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(loanStatement.loan.expected_payment / loanStatement.loan.duration_weeks)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Paid</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(loanStatement.total_paid)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Remaining</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(loanStatement.total_remaining)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Payment Schedule</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Week</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Amount Due</TableHead>
                        <TableHead>Amount Paid</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loanStatement.payment_records.map(payment => (
                        <TableRow key={payment.week_number}>
                          <TableCell>{payment.week_number}</TableCell>
                          <TableCell>
                            {format(new Date(payment.due_date), 'MMM dd, yyyy')}
                          </TableCell>
                          <TableCell>{formatCurrency(payment.amount_due)}</TableCell>
                          <TableCell>
                            {payment.amount_paid > 0 
                              ? formatCurrency(typeof payment.amount_paid === 'number' ? payment.amount_paid : parseFloat(payment.amount_paid))
                              : '-'}
                          </TableCell>
                          <TableCell>
                          <Badge className={getStatusColor(payment.status, payment.due_date)}>
                            {payment.status}
                            {payment.status === 'pending' && new Date(payment.due_date) < new Date() && ' (Overdue)'}
                          </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">Loan Statements</h1>
              <Button className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Statement
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Disbursed Year
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={filters.year}
                    onChange={(e) => setFilters({...filters, year: e.target.value})}
                  >
                    <option value="">All Years</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search (Name/Loan #)
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      className="pl-10 w-full p-2 border border-gray-300 rounded-md"
                      placeholder="Search..."
                      value={filters.search}
                      onChange={(e) => setFilters({...filters, search: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Loan Statements</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Loan Number</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Principal Amount</TableHead>
                      <TableHead>Disbursed Date</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Weekly Payment</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLoans.map(loan => (
                      <TableRow
                        key={loan.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleLoanClick(loan.id)}
                      >
                        <TableCell className="font-medium">
                          {loan.loan_number}
                        </TableCell>
                        <TableCell>{loan.member_name}</TableCell>
                        <TableCell>
                          {formatCurrency(loan.principal_amount)}
                        </TableCell>                        <TableCell>
                          {format(new Date(loan.disbursed_date), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>{loan.duration_weeks} weeks</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(loan.status)}>
                            {loan.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatCurrency(loan.expected_payment / loan.duration_weeks)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
};

export default LoanStatement;