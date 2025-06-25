import { useState } from "react";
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
import { mockMembers, mockLoans } from "../data/mockData";

const ApproveLoan = () => {
  const [loans, setLoans] = useState(mockLoans);
  const [showForm, setShowForm] = useState(false);
  const userRole = localStorage.getItem("userRole") || "admin";

  const [newLoan, setNewLoan] = useState({
    memberNumber: "",
    memberName: "",
    amount: "",
    reason: "",
    repaymentStartDate: "",
    duration: "",
  });

  const handleApproveLoan = () => {
    if (newLoan.memberNumber && newLoan.amount) {
      const loan = {
        id: Date.now(),
        loanNumber: `LN${Date.now()}`,
        memberName: newLoan.memberName,
        amount: parseFloat(newLoan.amount),
        disbursedDate: new Date().toISOString().split("T")[0],
        repaymentStartDate: newLoan.repaymentStartDate,
        status: "active" as const,
        reason: newLoan.reason,
        issuedBy: "Current Admin",
        duration: parseInt(newLoan.duration) || 12,
      };

      setLoans([...loans, loan]);
      setNewLoan({
        memberNumber: "",
        memberName: "",
        amount: "",
        reason: "",
        repaymentStartDate: "",
        duration: "",
      });
      setShowForm(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Approve Loan</h1>
          <Button onClick={() => setShowForm(true)}>New Loan Approval</Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Loan Disbursement Form</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="memberNumber">Member Number</Label>
                  <Input
                    id="memberNumber"
                    value={newLoan.memberNumber}
                    onChange={(e) =>
                      setNewLoan({ ...newLoan, memberNumber: e.target.value })
                    }
                    placeholder="Enter member number"
                  />
                </div>
                <div>
                  <Label htmlFor="memberName">Member Name</Label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={newLoan.memberName}
                    onChange={(e) =>
                      setNewLoan({ ...newLoan, memberName: e.target.value })
                    }
                  >
                    <option value="">Select member</option>
                    {mockMembers.map((member) => (
                      <option key={member.id} value={member.name}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="amount">Loan Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={newLoan.amount}
                    onChange={(e) =>
                      setNewLoan({ ...newLoan, amount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Duration (months)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={newLoan.duration}
                    onChange={(e) =>
                      setNewLoan({ ...newLoan, duration: e.target.value })
                    }
                    placeholder="12"
                  />
                </div>
                <div>
                  <Label htmlFor="reason">Reason for Loan</Label>
                  <Input
                    id="reason"
                    value={newLoan.reason}
                    onChange={(e) =>
                      setNewLoan({ ...newLoan, reason: e.target.value })
                    }
                    placeholder="Business expansion, etc."
                  />
                </div>
                <div>
                  <Label htmlFor="repaymentStartDate">
                    Repayment Start Date
                  </Label>
                  <Input
                    id="repaymentStartDate"
                    type="date"
                    value={newLoan.repaymentStartDate}
                    onChange={(e) =>
                      setNewLoan({
                        ...newLoan,
                        repaymentStartDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleApproveLoan}>Approve & Disburse</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Loan Number</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Disbursed Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Issued By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.slice(0, 10).map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium">
                      {loan.loanNumber}
                    </TableCell>
                    <TableCell>{loan.memberName}</TableCell>
                    <TableCell>Tsh {loan.amount.toFixed(2)}</TableCell>
                    <TableCell>{loan.disbursedDate}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(loan.status)}>
                        {loan.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{loan.issuedBy}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ApproveLoan;
