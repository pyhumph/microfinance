import { useState, useEffect } from "react";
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
import { Textarea } from "../components/ui/Textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Plus, Eye, Edit, Trash2, Search, X } from "lucide-react";
import { useToast } from "../components/ui/Toast";
import {
  getForms,
  createForm,
  updateFormStatus,
  calculateFormPrice,
  searchMembers,
  deleteForm,
  updateForm,
} from "../components/api/formApi";
import type { Form, MemberOption } from "../components/types";

const FormManagement = () => {
  const [forms, setForms] = useState<Form[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [memberOptions, setMemberOptions] = useState<MemberOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingForm, setEditingForm] = useState<Form | null>(null);
  const { toast } = useToast();
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  const [formData, setFormData] = useState({
    member_id: "",
    loan_amount: "",
    reason: "",
    issued_by: "",
    date_issued: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      setIsLoading(true);
      const data = await getForms();
      setForms(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch forms",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (id: number) => {
    try {
      const updatedForm = await updateFormStatus(id, "returned");
      setForms(forms.map((form) => (form.id === id ? updatedForm : form)));
      toast({
        title: "Success",
        description: "Form marked as returned",
      });
    } catch (error) {
      let errorMessage = "Failed to update form status";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleSearchMembers = async (query: string) => {
    if (!query.trim()) {
      setMemberOptions([]);
      return;
    }
    try {
      const members = await searchMembers(query);
      setMemberOptions(members);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to search members",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async () => {
    try {
      if (
        !formData.member_id ||
        !formData.loan_amount ||
        !formData.issued_by ||
        !formData.date_issued
      ) {
        toast({
          title: "Validation Error",
          description: "All fields are required",
          variant: "destructive",
        });
        return;
      }

      if (editingForm) {
        // Update existing form
        const updatedForm = await updateForm(editingForm.id, {
          ...formData,
          loan_amount: Number(formData.loan_amount),
        });
        setForms(
          forms.map((form) => (form.id === editingForm.id ? updatedForm : form))
        );
        toast({
          title: "Success",
          description: "Form updated successfully",
        });
      } else {
        // Create new form
        const createdForm = await createForm({
          ...formData,
          loan_amount: Number(formData.loan_amount),
        });
        setForms([createdForm, ...forms]);
        toast({
          title: "Success",
          description: "Form created successfully",
        });
      }

      resetForm();
    } catch (error) {
      toast({
        title: "Error",
        description: (error as any).message || "Failed to save form",
        variant: "destructive",
      });
    }
  };

  const handleEditForm = (form: Form) => {
    setEditingForm(form);
    setFormData({
      member_id: form.member_id,
      loan_amount: form.loan_amount.toString(),
      reason: form.reason || "",
      issued_by: form.issued_by,
      date_issued: form.date_issued,
    });
    setSearchQuery(`${form.member_id} - ${form.issued_to}`);
    setShowAddForm(true);
  };

  const handleDeleteForm = async (id: number) => {
    try {
      await deleteForm(id);
      setForms(forms.filter((form) => form.id !== id));
      toast({
        title: "Success",
        description: "Form deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: (error as any).message || "Failed to delete form",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      member_id: "",
      loan_amount: "",
      reason: "",
      issued_by: "",
      date_issued: new Date().toISOString().split("T")[0],
    });
    setSearchQuery("");
    setMemberOptions([]);
    setEditingForm(null);
    setShowAddForm(false);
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-TZ", {
      style: "currency",
      currency: "TZS",
      minimumFractionDigits: 2,
    }).format(amount);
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
          <Card className="bg-white">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>
                  {editingForm ? "Edit Form" : "Add New Form"}
                </CardTitle>
                <button
                  onClick={resetForm}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="memberSearch">Issued To (Member)</Label>
                  <div className="relative">
                    <Input
                      id="memberSearch"
                      value={searchQuery}
                      onChange={(e) => {
                        const query = e.target.value;
                        setSearchQuery(query);
                        handleSearchMembers(query);
                      }}
                      placeholder="Search by member ID or name"
                    />
                    <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  </div>
                  {searchQuery && memberOptions.length > 0 && (
                    <div className="mt-2 border rounded-md max-h-60 overflow-auto">
                      {memberOptions.map((member) => (
                        <div
                          key={member.id}
                          className="p-2 hover:bg-gray-100 cursor-pointer"
                          onClick={() => {
                            setFormData({ ...formData, member_id: member.id });
                            setSearchQuery(`${member.id} - ${member.name}`);
                            setMemberOptions([]);
                          }}
                        >
                          {member.id} - {member.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="issuedBy">Issued By</Label>
                  <Input
                    id="issuedBy"
                    value={formData.issued_by}
                    onChange={(e) =>
                      setFormData({ ...formData, issued_by: e.target.value })
                    }
                    placeholder="Officer name"
                  />
                </div>
                <div>
                  <Label htmlFor="dateIssued">Date Issued</Label>
                  <Input
                    id="dateIssued"
                    type="date"
                    value={formData.date_issued}
                    onChange={(e) =>
                      setFormData({ ...formData, date_issued: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="loanAmount">Loan Amount (TZS)</Label>
                  <Input
                    id="loanAmount"
                    type="number"
                    value={formData.loan_amount}
                    onChange={(e) =>
                      setFormData({ ...formData, loan_amount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="formPrice">Form Price (TZS)</Label>
                  <Input
                    id="formPrice"
                    type="text"
                    value={
                      formData.loan_amount
                        ? calculateFormPrice(
                            Number(formData.loan_amount)
                          ).toLocaleString()
                        : "0.00"
                    }
                    readOnly
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="reason">Reason For Loan</Label>
                <Textarea
                  id="reason"
                  rows={5}
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  placeholder="Enter your reason for the loan.."
                  className="w-full border rounded-md p-2"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSubmitForm}>
                  {editingForm ? "Update Form" : "Add Form"}
                </Button>
                <Button variant="outline" onClick={resetForm}>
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
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Form Number</TableHead>
                    <TableHead>Issued To</TableHead>
                    <TableHead>Member ID</TableHead>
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
                        {form.form_number}
                      </TableCell>
                      <TableCell>{form.issued_to}</TableCell>
                      <TableCell>{form.member_id}</TableCell>
                      <TableCell>{form.issued_by}</TableCell>
                      <TableCell>
                        {new Date(form.date_issued).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            form.status
                          )}`}
                        >
                          {form.status}
                        </span>
                      </TableCell>
                      <TableCell>{formatCurrency(form.form_price)}</TableCell>
                      <TableCell>{formatCurrency(form.loan_amount)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {form.status === "issued" &&
                            userRole === "operator" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateStatus(form.id)}
                              >
                                Mark Returned
                              </Button>
                            )}
                          {form.status !== "expired" && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditForm(form)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteForm(form.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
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

export default FormManagement;
