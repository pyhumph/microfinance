import { useState } from "react";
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
import { CheckCircle, XCircle, Eye } from "lucide-react";
import { mockFormData } from "../data/mockData";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";


type FormStatus = "issued" | "returned" | "expired" | "approved" | "rejected";

interface FormData {
  id: number;
  formNumber: string;
  issuedTo: string;
  issuedBy: string;
  dateIssued: string;
  status: FormStatus;
  formPrice: number;
  loanAmount: number;
  fileName: string | null;
}

const formatCurrency = (amount: number) => {
  if (typeof amount !== 'number') return '';
  return Number.isInteger(amount)
    ? `Tsh ${amount.toLocaleString()}`
    : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const FormReview = () => {
  const [forms, setForms] = useState<FormData[]>(
    mockFormData.filter((form) => form.status === "issued"),
  );
  const [allForms, setAllForms] = useState<FormData[]>([...mockFormData]);
  const userRole = getUserRole() || "admin";

  const handleApprove = (formId: number) => {
    setForms(
      forms.map((form) =>
        form.id === formId
          ? { ...form, status: "approved" as FormStatus }
          : form,
      ),
    );
    setAllForms(
      allForms.map((form) =>
        form.id === formId
          ? { ...form, status: "approved" as FormStatus }
          : form,
      ),
    );
  };

  const handleReject = (formId: number) => {
    setForms(
      forms.map((form) =>
        form.id === formId
          ? { ...form, status: "rejected" as FormStatus }
          : form,
      ),
    );
    setAllForms(
      allForms.map((form) =>
        form.id === formId
          ? { ...form, status: "rejected" as FormStatus }
          : form,
      ),
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Form Review</h1>
          <div className="flex gap-2">
            <Badge variant="outline">
              Pending: {allForms.filter((f) => f.status === "issued").length}
            </Badge>
            <Badge variant="outline">
              Approved: {allForms.filter((f) => f.status === "approved").length}
            </Badge>
            <Badge variant="outline">
              Rejected: {allForms.filter((f) => f.status === "rejected").length}
            </Badge>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Pending Forms for Review</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Form Number</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Issued By</TableHead>
                  <TableHead>Date Issued</TableHead>
                  <TableHead>Loan Amount</TableHead>
                  <TableHead>Status</TableHead>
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
                    <TableCell>{formatCurrency(form.loanAmount)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(form.status)}>
                        {form.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {form.status === "issued" && (
                          <>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApprove(form.id)}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(form.id)}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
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

export default FormReview;
