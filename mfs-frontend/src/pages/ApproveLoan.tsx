import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { useLoans } from '../components/hooks/useLoans';
import type { Loan, LoanFormData, PaymentScheduleItem } from '../components/types';
import { format, addWeeks } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/Alert';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';

const initialFormData: LoanFormData = {
  memberNumber: '',
  memberName: '',
  amount: '',
  reason: '',
  repaymentStartDate: '',
  processingFee: 0,
  interest: 0,
  totalPayment: 0,
  paymentSchedule: []
};

const ApproveLoan = () => {
  const { loans, isLoading, error, addLoan, removeLoan, getMemberDetails } = useLoans();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<LoanFormData>(initialFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const userRole = localStorage.getItem('userRole') || 'admin';

  const calculateLoanDetails = (amount: string, startDate: string) => {
    if (!amount) return;
    
    const principal = parseFloat(amount);
    if (isNaN(principal)) return;

    const processingFee = principal * 0.07;
    const interest = principal * 0.175;
    const totalPayment = principal + interest;
    
    const paymentSchedule: PaymentScheduleItem[] = [];
    if (startDate) {
      const start = new Date(startDate);
      for (let i = 0; i < 20; i++) {
        const paymentDate = addWeeks(start, i + 1);
        paymentSchedule.push({
          week: i + 1,
          date: format(paymentDate, 'yyyy-MM-dd'),
          amount: (totalPayment / 20).toFixed(2)
        });
      }
    }
    
    setFormData(prev => ({
      ...prev,
      processingFee: parseFloat(processingFee.toFixed(2)),
      interest: parseFloat(interest.toFixed(2)),
      totalPayment: parseFloat(totalPayment.toFixed(2)),
      paymentSchedule
    }));
  };

  const handleMemberNumberChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const memberNumber = e.target.value;
    setFormData(prev => ({ ...prev, memberNumber }));
    
    if (memberNumber) {
      try {
        const member = await getMemberDetails(memberNumber);
        setFormData(prev => ({
          ...prev,
          memberName: member.name
        }));
        setFormError(null);
      } catch (err) {
        setFormData(prev => ({
          ...prev,
          memberName: ''
        }));
       setFormError('Member not found'); 
      }
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const amount = e.target.value;
    setFormData(prev => ({ ...prev, amount }));
    calculateLoanDetails(amount, formData.repaymentStartDate);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setFormData(prev => ({ ...prev, repaymentStartDate: date }));
    calculateLoanDetails(formData.amount, date);
  };

  const handleSubmit = async () => {
    if (!formData.memberNumber || !formData.amount || !formData.repaymentStartDate) {
      setFormError('Please fill all required fields');
      return;
    }

    try {
      await addLoan({
        member_id: formData.memberNumber,
        member_name: formData.memberName,
        principal_amount: parseFloat(formData.amount),
        repayment_start_date: formData.repaymentStartDate,
        reason: formData.reason
      });
      setFormData(initialFormData);
      setShowForm(false);
      setFormError(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create loan');
    }
  };

  const handleDeleteLoan = async (loanId: number) => {
    if (!window.confirm('Are you sure you want to delete this loan?')) return;
    try {
      await removeLoan(loanId);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to delete loan');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Loan Management</h1>
          <Button onClick={() => setShowForm(true)} disabled={isLoading}>
            New Loan Approval
          </Button>
        </div>

        {/* {(error || formError) && (
          <Alert variant="destructive">
            <ExclamationTriangleIcon className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error || formError}</AlertDescription>
          </Alert>
        )} */}

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Loan Disbursement Form</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="memberNumber">Member Number *</Label>
                  <Input
                    id="memberNumber"
                    value={formData.memberNumber}
                    onChange={handleMemberNumberChange}
                    placeholder="Enter member number"
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="memberName">Member Name</Label>
                  <Input
                    id="memberName"
                    value={formData.memberName}
                    readOnly
                    placeholder="Will auto-populate"
                  />
                </div>
                <div>
                  <Label htmlFor="amount">Loan Amount (Tsh) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="repaymentStartDate">Repayment Start Date *</Label>
                  <Input
                    id="repaymentStartDate"
                    type="date"
                    value={formData.repaymentStartDate}
                    onChange={handleDateChange}
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="reason">Reason for Loan</Label>
                  <Input
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Business expansion, etc."
                    disabled={isLoading}
                  />
                </div>
              </div>

              {formData.amount && (
                <div className="mt-4 p-4 border rounded-lg bg-gray-50">
                  <h3 className="font-medium mb-2">Loan Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <Label>Principal Amount</Label>
                      <div className="font-medium">Tsh {parseFloat(formData.amount).toFixed(2)}</div>
                    </div>
                    <div>
                      <Label>Processing Fee (7%)</Label>
                      <div className="font-medium">Tsh {formData.processingFee.toFixed(2)}</div>
                    </div>
                    <div>
                      <Label>Interest (17.5%)</Label>
                      <div className="font-medium">Tsh {formData.interest.toFixed(2)}</div>
                    </div>
                    <div>
                      <Label>Total Payment</Label>
                      <div className="font-medium">Tsh {formData.totalPayment.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSubmit} disabled={isLoading}>
                  {isLoading ? 'Processing...' : 'Approve & Disburse'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowForm(false);
                    setFormError(null);
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Recent Loan Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && !loans.length ? (
              <div className="flex justify-center py-8">Loading loans...</div>
            ) : (
              <Table>        setFormError(null);

                <TableHeader>
                  <TableRow>
                    <TableHead>Loan Number</TableHead>
                    <TableHead>Member ID</TableHead>
                    <TableHead>Member Name</TableHead>
                    <TableHead>Principal Amount</TableHead>
                    <TableHead>Expected Payment</TableHead>
                    <TableHead>Disbursed Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Issued By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loans.map((loan) => (
                    <TableRow key={loan.id}>
                      <TableCell className="font-medium">
                        {loan.loan_number}
                      </TableCell>
                      <TableCell>{loan.member_id}</TableCell>
                      <TableCell>{loan.member_name}</TableCell>
                      <TableCell>
                        Tsh {typeof loan.principal_amount === 'number' 
                          ? loan.principal_amount.toFixed(2)
                          : 'Invalid amount'}
                      </TableCell>                      
                      <TableCell>
                        Tsh {typeof loan.expected_payment === 'number'
                          ? loan.expected_payment.toFixed(2)
                          : 'Invalid amount'}
                     </TableCell>                      
                      <TableCell>{loan.disbursed_date}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(loan.status)}>
                          {loan.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{loan.issued_by}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => handleDeleteLoan(loan.id)}
                            disabled={isLoading}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ApproveLoan;        setFormError(null);
