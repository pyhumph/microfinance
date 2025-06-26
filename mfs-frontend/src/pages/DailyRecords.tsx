import { useState } from "react";
import Layout from "../components/common/Layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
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
import { Calendar, Users, FileText, DollarSign } from "lucide-react";

const DailyRecords = () => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Mock daily data
  const dailyData = {
    newRegistrations: [
      {
        id: 1,
        name: "Alice Johnson",
        groupName: "Unity Group",
        time: "09:30 AM",
      },
      {
        id: 2,
        name: "Bob Wilson",
        groupName: "Progress Group",
        time: "11:15 AM",
      },
    ],
    loanApplications: [
      {
        id: 1,
        member: "Mary Smith",
        amount: 5000,
        status: "pending",
        time: "10:00 AM",
      },
      {
        id: 2,
        member: "John Doe",
        amount: 3000,
        status: "approved",
        time: "02:30 PM",
      },
    ],
    payments: [
      {
        id: 1,
        member: "Sarah Brown",
        amount: 25700,
        type: "normal",
        time: "09:00 AM",
      },
      {
        id: 2,
        member: "Mike Davis",
        amount: 45200,
        type: "double",
        time: "01:00 PM",
      },
      {
        id: 3,
        member: "Lisa Garcia",
        amount: 92000,
        type: "advance",
        time: "03:45 PM",
      },
    ],
    forms: [
      {
        id: 1,
        formNumber: "F001",
        member: "Tom Anderson",
        status: "issued",
        time: "11:30 AM",
      },
      {
        id: 2,
        formNumber: "F002",
        member: "Jane Miller",
        status: "returned",
        time: "04:00 PM",
      },
    ],
  };

  const totalCollected = dailyData.payments.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  );

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Daily Records</h1>
          <div className="flex items-center gap-2">
            <Label htmlFor="date">Date:</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">New Registrations</p>
                  <p className="text-2xl font-bold">
                    {dailyData.newRegistrations.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Loan Applications</p>
                  <p className="text-2xl font-bold">
                    {dailyData.loanApplications.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <DollarSign className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Collected</p>
                  <p className="text-2xl font-bold">
                    Tsh {totalCollected.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Calendar className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">Forms Processed</p>
                  <p className="text-2xl font-bold">{dailyData.forms.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* New Registrations */}
        <Card>
          <CardHeader>
            <CardTitle>New Member Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Group Name</TableHead>
                  <TableHead>Registration Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dailyData.newRegistrations.map((registration) => (
                  <TableRow key={registration.id}>
                    <TableCell className="font-medium">
                      {registration.name}
                    </TableCell>
                    <TableCell>{registration.groupName}</TableCell>
                    <TableCell>{registration.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Payments Collected */}
        <Card>
          <CardHeader>
            <CardTitle>Payments Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dailyData.payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      {payment.member}
                    </TableCell>
                    <TableCell>Tsh {payment.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          payment.type === "normal" ? "default" : "secondary"
                        }
                      >
                        {payment.type}
                      </Badge>
                    </TableCell>
                    <TableCell>{payment.time}</TableCell>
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

export default DailyRecords;
