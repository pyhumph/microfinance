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
import { mockMembers, mockPayments } from "../data/mockData";

const LoanCollection = () => {
  const [payments, setPayments] = useState(mockPayments);
  const [showForm, setShowForm] = useState(false);
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  const [newPayment, setNewPayment] = useState({
    memberName: "",
    amount: "",
    paymentType: "normal",
    collectionDate: new Date().toISOString().split("T")[0],
  });

  const handleRecordPayment = () => {
    if (newPayment.memberName && newPayment.amount) {
      const payment = {
        id: Date.now(),
        memberName: newPayment.memberName,
        amount: parseFloat(newPayment.amount),
        paymentType: newPayment.paymentType as "normal" | "double" | "advance",
        collectionDate: newPayment.collectionDate,
        collectedBy: "Current User",
      };

      setPayments([payment, ...payments]);
      setNewPayment({
        memberName: "",
        amount: "",
        paymentType: "normal",
        collectionDate: new Date().toISOString().split("T")[0],
      });
      setShowForm(false);
    }
  };

  const getPaymentTypeColor = (type: string) => {
    switch (type) {
      case "normal":
        return "bg-blue-100 text-blue-800";
      case "double":
        return "bg-green-100 text-green-800";
      case "advance":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Loan Collection</h1>
          <Button onClick={() => setShowForm(true)}>Record Payment</Button>
        </div>

        {showForm && (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Record New Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="memberName">Member Name</Label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={newPayment.memberName}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        memberName: e.target.value,
                      })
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
                  <Label htmlFor="amount">Payment Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={newPayment.amount}
                    onChange={(e) =>
                      setNewPayment({ ...newPayment, amount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="paymentType">Payment Type</Label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={newPayment.paymentType}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        paymentType: e.target.value,
                      })
                    }
                  >
                    <option value="normal">Normal Payment</option>
                    <option value="double">Double Payment</option>
                    <option value="advance">Advance Payment</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="collectionDate">Collection Date</Label>
                  <Input
                    id="collectionDate"
                    type="date"
                    value={newPayment.collectionDate}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        collectionDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleRecordPayment}>Record Payment</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Recent Collections</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead>Collection Date</TableHead>
                  <TableHead>Collected By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      {payment.memberName}
                    </TableCell>
                    <TableCell>${payment.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge
                        className={getPaymentTypeColor(payment.paymentType)}
                      >
                        {payment.paymentType}
                      </Badge>
                    </TableCell>
                    <TableCell>{payment.collectionDate}</TableCell>
                    <TableCell>{payment.collectedBy}</TableCell>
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

export default LoanCollection;
