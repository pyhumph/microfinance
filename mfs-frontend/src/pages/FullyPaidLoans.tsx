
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
import { Download, CheckCircle } from "lucide-react";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";


const FullyPaidLoans = () => {
  const userRole = getUserRole() || "loan-officer";

  // Mock fully paid loans data
  const fullyPaidLoans = [
    {
      id: 1,
      loanNumber: "LN001",
      memberName: "John Doe",
      principalAmount: 5000,
      interestAmount: 500,
      totalAmount: 5500,
      totalPaid: 5500,
      lastPaymentDate: "2024-01-15",
      duration: 12,
    },
    {
      id: 2,
      loanNumber: "LN003",
      memberName: "Sarah Brown",
      principalAmount: 3000,
      interestAmount: 300,
      totalAmount: 3300,
      totalPaid: 3300,
      lastPaymentDate: "2024-01-20",
      duration: 6,
    },
    {
      id: 3,
      loanNumber: "LN005",
      memberName: "Mike Davis",
      principalAmount: 7500,
      interestAmount: 750,
      totalAmount: 8250,
      totalPaid: 8250,
      lastPaymentDate: "2024-01-25",
      duration: 18,
    },
  ];

  const totalPrincipal = fullyPaidLoans.reduce(
    (sum, loan) => sum + loan.principalAmount,
    0,
  );
  const totalInterest = fullyPaidLoans.reduce(
    (sum, loan) => sum + loan.interestAmount,
    0,
  );
  const totalAmount = fullyPaidLoans.reduce(
    (sum, loan) => sum + loan.totalAmount,
    0,
  );

  const formatCurrency = (amount: number) => {
    if (typeof amount !== 'number') return '';
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Fully Paid Loans</h1>
          <Button className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Loans Closed</p>
                  <p className="text-2xl font-bold">{fullyPaidLoans.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div>
                <p className="text-sm text-gray-600">Total Principal</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totalPrincipal)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div>
                <p className="text-sm text-gray-600">Total Interest Earned</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalInterest)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div>
                <p className="text-sm text-gray-600">Total Amount Collected</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(totalAmount)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fully Paid Loans Table */}
        <Card>
          <CardHeader>
            <CardTitle>Completed Loan Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loan ID</TableHead>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Principal Amount</TableHead>
                  <TableHead>Interest Amount</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Total Paid</TableHead>
                  <TableHead>Last Payment Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fullyPaidLoans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium">
                      {loan.loanNumber}
                    </TableCell>
                    <TableCell>{loan.memberName}</TableCell>
                    <TableCell>{formatCurrency(loan.principalAmount)}</TableCell>
                    <TableCell className="text-green-600">
                      {formatCurrency(loan.interestAmount)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(loan.totalAmount)}
                    </TableCell>
                    <TableCell className="text-blue-600">
                      {formatCurrency(loan.totalPaid)}
                    </TableCell>
                    <TableCell>{loan.lastPaymentDate}</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Closed
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
  );
};

export default FullyPaidLoans;
