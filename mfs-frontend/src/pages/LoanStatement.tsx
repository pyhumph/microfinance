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
import {
  mockMembers,
  mockLoans,
  generatePaymentSchedule,
} from "../data/mockData";
import { Download, Search } from "lucide-react";

const LoanStatement = () => {
  const [selectedMember, setSelectedMember] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLoan, setSelectedLoan] = useState(null);
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Filter loans based on all criteria
  const filteredLoans = mockLoans.filter((loan) => {
    const matchesMember = selectedMember
      ? loan.memberName === selectedMember
      : true;
    const matchesStatus = statusFilter ? loan.status === statusFilter : true;
    const matchesDate = dateFilter
      ? loan.disbursedDate.includes(dateFilter)
      : true;
    const matchesSearch = searchQuery
      ? loan.memberName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loan.loanNumber.toLowerCase().includes(searchQuery.toLowerCase())
      : true;

    return matchesMember && matchesStatus && matchesDate && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleLoanClick = (loan) => {
    setSelectedLoan(loan);
  };

  const handleBackToList = () => {
    setSelectedLoan(null);
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        {!selectedLoan ? (
          <>
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                Loan Statement
              </h1>
              <Button className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Statement
              </Button>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* <div> */}
                {/*   <label className="block text-sm font-medium text-gray-700 mb-1"> */}
                {/*     Member */}
                {/*   </label> */}
                {/*   <select */}
                {/*     className="w-full p-2 border border-gray-300 rounded-md" */}
                {/*     value={selectedMember} */}
                {/*     onChange={(e) => setSelectedMember(e.target.value)} */}
                {/*   > */}
                {/*     <option value="">All Members</option> */}
                {/*     {mockMembers.map((member) => ( */}
                {/*       <option key={member.id} value={member.name}> */}
                {/*         {member.name} */}
                {/*       </option> */}
                {/*     ))} */}
                {/*   </select> */}
                {/* </div> */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="overdue">Overdue</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Disbursed Year
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  >
                    <option value="">All Years</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                    <option value="2022">2022</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search (Name/Loan #)
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      className="pl-10 w-full p-2 border border-gray-300 rounded-md"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loan Summary */}
            {selectedMember && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div>
                      <p className="text-sm text-gray-600">
                        Total Active Loans
                      </p>
                      <p className="text-2xl font-bold">
                        {
                          filteredLoans.filter(
                            (loan) => loan.status === "active",
                          ).length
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
                        {filteredLoans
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
                          filteredLoans.filter(
                            (loan) => loan.status === "completed",
                          ).length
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
                      <TableHead>Weekly Payment</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLoans.map((loan) => (
                      <TableRow
                        key={loan.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleLoanClick(loan)}
                      >
                        <TableCell className="font-medium">
                          {loan.loanNumber}
                        </TableCell>
                        <TableCell>{loan.memberName}</TableCell>
                        <TableCell>Tsh {loan.amount.toFixed(2)}</TableCell>
                        <TableCell>{loan.disbursedDate}</TableCell>
                        <TableCell>{loan.duration} weeks</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(loan.status)}>
                            {loan.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          Tsh{((loan.amount * 1.1) / loan.duration).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Button variant="ghost" className="mb-4" onClick={handleBackToList}>
              ← Back to loan list
            </Button>

            <Card>
              <CardHeader>
                <CardTitle>
                  Loan Details for {selectedLoan.memberName} -{" "}
                  {selectedLoan.loanNumber}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Principal Amount</p>
                    <p className="text-lg font-semibold">
                      Tsh {selectedLoan.amount.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Disbursed Date</p>
                    <p className="text-lg font-semibold">
                      {selectedLoan.disbursedDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <Badge className={getStatusColor(selectedLoan.status)}>
                      {selectedLoan.status}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-lg font-semibold">
                      {selectedLoan.duration} weeks
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Weekly Payment</p>
                    <p className="text-lg font-semibold">
                      Tsh
                      {(
                        (selectedLoan.amount * 1.1) /
                        selectedLoan.duration
                      ).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Repayment</p>
                    <p className="text-lg font-semibold">
                      Tsh {(selectedLoan.amount * 1.1).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    Payment Schedule
                  </h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Week</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Scheduled Payment</TableHead>
                        <TableHead>Actual Payment</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {generatePaymentSchedule(selectedLoan).map((payment) => (
                        <TableRow key={payment.week}>
                          <TableCell>{payment.week}</TableCell>
                          <TableCell>{payment.dueDate}</TableCell>
                          <TableCell>
                            Tsh {payment.scheduledPayment.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {payment.actualPayment
                              ? `Tsh ${payment.actualPayment.toFixed(2)}`
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(payment.status)}>
                              {payment.status}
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
        )}
      </div>
    </Layout>
  );
};

export default LoanStatement;
