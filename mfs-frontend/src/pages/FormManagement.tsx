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
import { Plus, Upload, Eye, Edit } from "lucide-react";
import { mockFormData } from "../data/mockData";

const FormManagement = () => {
  const [forms, setForms] = useState(mockFormData);
  const [showAddForm, setShowAddForm] = useState(false);
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  const [newForm, setNewForm] = useState({
    formNumber: "",
    issuedTo: "",
    issuedBy: "",
    dateIssued: "",
    formPrice: "",
    loanAmount: "",
    file: null as File | null,
  });

  const handleAddForm = () => {
    if (newForm.formNumber && newForm.issuedTo) {
      const form = {
        id: Date.now(),
        formNumber: newForm.formNumber,
        issuedTo: newForm.issuedTo,
        issuedBy: newForm.issuedBy || "Current User",
        dateIssued:
          newForm.dateIssued || new Date().toISOString().split("T")[0],
        status: "issued" as const,
        formPrice: parseFloat(newForm.formPrice) || 0,
        loanAmount: parseFloat(newForm.loanAmount) || 0,
        fileName: newForm.file?.name || null,
      };

      setForms([...forms, form]);
      setNewForm({
        formNumber: "",
        issuedTo: "",
        issuedBy: "",
        dateIssued: "",
        formPrice: "",
        loanAmount: "",
        file: null,
      });
      setShowAddForm(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "issued":
        return "text-blue-600 bg-blue-100";
      case "expired":
        return "text-red-600 bg-red-100";
      case "returned":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Form Management</h1>
          <Button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add New Form
          </Button>
        </div>

        {showAddForm && (
          <Card>
            <CardHeader>
              <CardTitle>Add New Form</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="formNumber">Form Number</Label>
                  <Input
                    id="formNumber"
                    value={newForm.formNumber}
                    onChange={(e) =>
                      setNewForm({ ...newForm, formNumber: e.target.value })
                    }
                    placeholder="Enter form number"
                  />
                </div>
                <div>
                  <Label htmlFor="issuedTo">Issued To</Label>
                  <Input
                    id="issuedTo"
                    value={newForm.issuedTo}
                    onChange={(e) =>
                      setNewForm({ ...newForm, issuedTo: e.target.value })
                    }
                    placeholder="Member name"
                  />
                </div>
                <div>
                  <Label htmlFor="issuedBy">Issued By</Label>
                  <Input
                    id="issuedBy"
                    value={newForm.issuedBy}
                    onChange={(e) =>
                      setNewForm({ ...newForm, issuedBy: e.target.value })
                    }
                    placeholder="Officer name"
                  />
                </div>
                <div>
                  <Label htmlFor="dateIssued">Date Issued</Label>
                  <Input
                    id="dateIssued"
                    type="date"
                    value={newForm.dateIssued}
                    onChange={(e) =>
                      setNewForm({ ...newForm, dateIssued: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="formPrice">Form Price</Label>
                  <Input
                    id="formPrice"
                    type="number"
                    value={newForm.formPrice}
                    onChange={(e) =>
                      setNewForm({ ...newForm, formPrice: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="loanAmount">Loan Amount</Label>
                  <Input
                    id="loanAmount"
                    type="number"
                    value={newForm.loanAmount}
                    onChange={(e) =>
                      setNewForm({ ...newForm, loanAmount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="file">Upload Form (PDF)</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf"
                  onChange={(e) =>
                    setNewForm({
                      ...newForm,
                      file: e.target.files?.[0] || null,
                    })
                  }
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddForm}>Add Form</Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Forms List</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Form Number</TableHead>
                  <TableHead>Issued To</TableHead>
                  <TableHead>Issued By</TableHead>
                  <TableHead>Date Issued</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Form Price</TableHead>
                  <TableHead>Loan Amount</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {forms.map((form) => (
                  <TableRow key={form.id}>
                    <TableCell className="font-medium">
                      {form.formNumber}
                    </TableCell>
                    <TableCell>{form.issuedTo}</TableCell>
                    <TableCell>{form.issuedBy}</TableCell>
                    <TableCell>{form.dateIssued}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(form.status)}`}
                      >
                        {form.status}
                      </span>
                    </TableCell>
                    <TableCell>${form.formPrice.toFixed(2)}</TableCell>
                    <TableCell>${form.loanAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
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

export default FormManagement;
