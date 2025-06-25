import { useState } from "react";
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
import { mockMembers, mockLoans } from "../data/mockData";
import { Download } from "lucide-react";

const LoanStatement = () => {
  const [selectedMember, setSelectedMember] = useState("");
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  const memberLoans = mockLoans.filter((loan) =>
    selectedMember ? loan.memberName === selectedMember : true,
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Loan Statement</h1>
          <Button className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Statement
          </Button>
        </div>

        {/* Filter */}
        <Card>
          <CardHeader>
            <CardTitle>Filter by Member</CardTitle>
          </CardHeader>
          <CardContent>
            <select
              className="w-full md:w-64 p-2 border border-gray-300 rounded-md"
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
            >
              <option value="">All Members</option>
              {mockMembers.map((member) => (
                <option key={member.id} value={member.name}>
                  {member.name}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        {/* Loan Summary */}
        {selectedMember && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-gray-600">Total Active Loans</p>
                  <p className="text-2xl font-bold">
                    {
                      memberLoans.filter((loan) => loan.status === "active")
                        .length
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-gray-600">
                    Total Amount Outstanding
                  </p>
                  <p className="text-2xl font-bold">
                    $
                    {memberLoans
                      .filter((loan) => loan.status === "active")
                      .reduce((sum, loan) => sum + loan.amount, 0)
                      .toFixed(2)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-gray-600">Completed Loans</p>
                  <p className="text-2xl font-bold">
                    {
                      memberLoans.filter((loan) => loan.status === "completed")
                        .length
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Loans Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedMember ? `Loans for ${selectedMember}` : "All Loans"}
            </CardTitle>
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
                  <TableHead>Monthly Payment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {memberLoans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium">
                      {loan.loanNumber}
                    </TableCell>
                    <TableCell>{loan.memberName}</TableCell>
                    <TableCell>${loan.amount.toFixed(2)}</TableCell>
                    <TableCell>{loan.disbursedDate}</TableCell>
                    <TableCell>{loan.duration} months</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(loan.status)}>
                        {loan.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      ${((loan.amount * 1.1) / loan.duration).toFixed(2)}
                    </TableCell>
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

export default LoanStatement;
