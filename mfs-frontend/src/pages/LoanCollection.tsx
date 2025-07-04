import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { useLoans } from "../components/hooks/useLoans";

const LoanCollection = () => {
  const { collectPayment, getLoanDetails } = useLoans();
  const [payments, setPayments] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const userRole = localStorage.getItem("userRole") || "loan-officer";
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [paymentData, setPaymentData] = useState({
    loan_number: "",
    week_number: "",
    amount: "",
    collectionDate: new Date().toISOString().split("T")[0],
    collector_id: currentUser.id || "Sarah",
    collector_name: currentUser.name || ""
  });

  const handleLoanNumberChange = async (e) => {
    const loanNumber = e.target.value;
    setPaymentData(prev => ({ ...prev, loan_number: loanNumber }));
    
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
    if (!paymentData.loan_number || !paymentData.week_number || !paymentData.amount) {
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
        collector_name: paymentData.collector_name
      });

      // Refresh the data
      const updatedDetails = await getLoanDetails(paymentData.loan_number);
      setSelectedLoan(updatedDetails.loan);
      setPayments(updatedDetails.payment_records);
      
      // Reset form
      setPaymentData(prev => ({
        ...prev,
        week_number: "",
        amount: "",
        collectionDate: new Date().toISOString().split("T")[0]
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
      case "paid": return "bg-green-100 text-green-800";
      case "overdue": return "bg-red-100 text-red-800";
      default: return "bg-blue-100 text-blue-800";
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Loan Payment Collection</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Record Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="loan_number">Loan Number *</Label>
                <Input
                  id="loan_number"
                  value={paymentData.loan_number}
                  onChange={handleLoanNumberChange}
                  placeholder="Enter loan number"
                  disabled={isLoading}
                />
              </div>
              <div>
                <Label htmlFor="member_id">Member ID</Label>
                <Input
                  id="member_id"
                  value={selectedLoan?.member_id || ""}
                  readOnly
                />
              </div>
              <div>
                <Label htmlFor="member_name">Member Name</Label>
                <Input
                  id="member_name"
                  value={selectedLoan?.member_name || ""}
                  readOnly
                />
              </div>
              <div>
                <Label htmlFor="week_number">Week Number *</Label>
                <Input
                  id="week_number"
                  type="number"
                  min="1"
                  max={selectedLoan?.duration_weeks || "20"}
                  value={paymentData.week_number}
                  onChange={(e) =>
                    setPaymentData(prev => ({ ...prev, week_number: e.target.value }))
                  }
                  placeholder="1-20"
                  disabled={isLoading || !selectedLoan}
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount *</Label>
                <Input
                  id="amount"
                  type="number"
                  value={paymentData.amount}
                  onChange={(e) =>
                    setPaymentData(prev => ({ ...prev, amount: e.target.value }))
                  }
                  placeholder="0.00"
                  disabled={isLoading || !selectedLoan}
                />
              </div>
              <div>
                <Label htmlFor="collectionDate">Collection Date *</Label>
                <Input
                  id="collectionDate"
                  type="date"
                  value={paymentData.collectionDate}
                  onChange={(e) =>
                    setPaymentData(prev => ({
                      ...prev,
                      collectionDate: e.target.value,
                    }))
                  }
                  disabled={isLoading}
                />
              </div>
              <div>
                <Label htmlFor="collector_name">Collected By</Label>
                <Input
                  id="collector_name"
                  value={paymentData.collector_name}
                  onChange={(e) =>
                    setPaymentData(prev => ({
                      ...prev,
                      collector_name: e.target.value,
                    }))
                  }
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleRecordPayment} 
                disabled={isLoading || !selectedLoan}
              >
                {isLoading ? "Processing..." : "Record Payment"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {selectedLoan && (
          <Card>
            <CardHeader>
              <CardTitle>Payment History for {selectedLoan.loan_number}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Week</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Amount Due</TableHead>
                    <TableHead>Amount Paid</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Collected By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.length > 0 ? (
                    payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>{payment.week_number}</TableCell>
                        <TableCell>
                          {new Date(payment.due_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          Tsh {parseFloat(payment.amount_due).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {payment.amount_paid > 0 
                            ? `Tsh ${parseFloat(payment.amount_paid).toFixed(2)}` 
                            : '-'}
                        </TableCell>
                        <TableCell>
                          {payment.payment_date 
                            ? new Date(payment.payment_date).toLocaleDateString()
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(payment.status)}>
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{payment.collector_name || '-'}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4">
                        No payment records found for this loan
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default LoanCollection;