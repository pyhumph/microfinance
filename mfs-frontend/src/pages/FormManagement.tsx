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
import { Plus, Eye, Edit, Trash2, Search } from "lucide-react";
import { useToast } from "../components/ui/Toast";
import {
  getForms,
  createForm,
  updateFormStatus,
  calculateFormPrice,
  searchMembers,
} from "../components/api/formApi";
import type { MemberOption } from "../components/types";



const FormManagement = () => {
  const [forms, setForms] = useState<Form[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [memberOptions, setMemberOptions] = useState<MemberOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  const [newForm, setNewForm] = useState<CreateFormData>({
    member_id: "",
    loan_amount: "",
    reason: "",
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

  const handleSearchMembers = async (query: string) => {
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

  const handleAddForm = async () => {
    try {
      if (!newForm.member_id || !newForm.loan_amount) {
        toast({
          title: "Validation Error",
          description: "Member and Loan Amount are required",
          variant: "destructive",
        });
        return;
      }

      const createdForm = await createForm({
        ...newForm,
        loan_amount: Number(newForm.loan_amount),
      });
      
      setForms([createdForm, ...forms]);
      setNewForm({
        member_id: "",
        loan_amount: "",
        reason: "",
      });
      setShowAddForm(false);
      setSearchQuery("");
      setMemberOptions([]);
      
      toast({
        title: "Success",
        description: "Form created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to create form",
        variant: "destructive",
      });
    }
  };

  const handleUpdateStatus = async (id: number) => {
    try {
      const updatedForm = await updateFormStatus(id, "returned");
      setForms(forms.map(form => 
        form.id === id ? updatedForm : form
      ));
      toast({
        title: "Success",
        description: "Form marked as returned",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to update form status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteForm = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setForms(forms.filter(form => form.id !== id));
      toast({
        title: "Success",
        description: "Form deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete form",
        variant: "destructive",
      });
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-TZ', {
      style: 'currency',
      currency: 'TZS',
      minimumFractionDigits: 2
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
              <CardTitle>Add New Form</CardTitle>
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
                        setSearchQuery(e.target.value);
                        handleSearchMembers(e.target.value);
                      }}
                      placeholder="Search by member ID or name"
                    />
                    <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  </div>
                  {searchQuery && (
                    <div className="mt-2 border rounded-md max-h-60 overflow-auto">
                      {memberOptions.length > 0 ? (
                        memberOptions.map((member) => (
                          <div
                            key={member.id}
                            className="p-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                              setNewForm({ ...newForm, member_id: member.id });
                              setSearchQuery(`${member.id} - ${member.name}`);
                              setMemberOptions([]);
                            }}
                          >
                            {member.id} - {member.name}
                          </div>
                        ))
                      ) : (
                        <div className="p-2 text-gray-500">No members found</div>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="loanAmount">Loan Amount (TZS)</Label>
                  <Input
                    id="loanAmount"
                    type="number"
                    value={newForm.loan_amount}
                    onChange={(e) =>
                      setNewForm({ ...newForm, loan_amount: e.target.value })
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
                      newForm.loan_amount 
                        ? calculateFormPrice(Number(newForm.loan_amount)).toLocaleString()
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
                  value={newForm.reason}
                  onChange={(e) =>
                    setNewForm({ ...newForm, reason: e.target.value })
                  }
                  placeholder="Enter your reason for the loan.."
                  className="w-full border rounded-md p-2"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddForm}>Add Form</Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowAddForm(false);
                    setSearchQuery("");
                    setMemberOptions([]);
                  }}
                >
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
                        {form.formNumber}
                      </TableCell>
                      <TableCell>{form.issuedTo}</TableCell>
                      <TableCell>{form.memberId}</TableCell>
                      <TableCell>{form.issuedBy}</TableCell>
                      <TableCell>
                        {new Date(form.dateIssued).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(form.status)}`}
                        >
                          {form.status}
                        </span>
                      </TableCell>
                      <TableCell>{formatCurrency(form.formPrice)}</TableCell>
                      <TableCell>{formatCurrency(form.loanAmount)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {form.status === 'issued' && userRole === 'operator' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleUpdateStatus(form.id)}
                            >
                              Mark Returned
                            </Button>
                          )}
                          {form.status !== 'expired' && (
                            <>
                              <Button variant="outline" size="sm">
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