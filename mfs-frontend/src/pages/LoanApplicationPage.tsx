import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Textarea } from "../components/ui/Textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Alert, AlertDescription } from "../components/ui/Alert";
import { CheckCircle, AlertCircle, XCircle } from "lucide-react";
import MemberAutocomplete from "../components/shared/MemberAutocomplete";
import GuarantorBlock from "../components/shared/GuarantorBlock";
import MoneyInput from "../components/shared/MoneyInput";
import {
  validateLoanDraft,
  createLoan,
  getNextLoanId,
} from "../components/api/loanApi";

interface Member {
  member_id: string;
  name: string;
  phone: string;
}

interface Guarantor {
  name: string;
  address: string;
  phone: string;
}

interface LoanFormData {
  member_id: string;
  member_name: string;
  member_phone: string;
  principal_amount: number;
  interest_rate: number;
  loan_purpose: string;
  issued_date: string;
  issued_by: string;
  repayment_start_date: string;
  guarantors: Guarantor[];
  loan_id?: string;
}

const initialGuarantor: Guarantor = { name: "", address: "", phone: "" };

export default function LoanApplicationPage() {
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState<LoanFormData>({
    member_id: "",
    member_name: "",
    member_phone: "",
    principal_amount: 0,
    interest_rate: 17.5,
    loan_purpose: "",
    issued_date: new Date().toISOString().split("T")[0],
    issued_by: "",
    repayment_start_date: "",
    guarantors: [],
    loan_id: "",
  });

  const [nextLoanId, setNextLoanId] = useState<string>("");

  // Fetch next loan ID on component mount
  useEffect(() => {
    const fetchNextLoanId = async () => {
      try {
        const response = await getNextLoanId();
        setNextLoanId(response.nextLoanId);
      } catch (error) {
        console.error("Failed to fetch next loan ID:", error);
        setNextLoanId("LID0001"); // Fallback
      }
    };

    fetchNextLoanId();
  }, []);

  // Generate preview loan ID for display
  const getPreviewLoanId = () => {
    if (formData.loan_id) {
      return formData.loan_id;
    }
    return nextLoanId || "Loading...";
  };

  const [showGuarantors, setShowGuarantors] = useState(false);
  const [isValidated, setIsValidated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const userRole = localStorage.getItem("userRole") || "admin";

  // Handle member selection
  const handleMemberSelect = (member: Member | null) => {
    setSelectedMember(member);
    if (member) {
      setFormData((prev) => ({
        ...prev,
        member_id: member.member_id,
        member_name: member.name,
        member_phone: member.phone,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        member_id: "",
        member_name: "",
        member_phone: "",
      }));
    }
    setIsValidated(false);
    setValidationError("");
  };

  // Add guarantor
  const addGuarantor = () => {
    if (formData.guarantors.length < 3) {
      setFormData((prev) => ({
        ...prev,
        guarantors: [...prev.guarantors, { ...initialGuarantor }],
      }));
      setShowGuarantors(true);
    }
  };

  // Update guarantor
  const updateGuarantor = (index: number, guarantor: Guarantor) => {
    setFormData((prev) => ({
      ...prev,
      guarantors: prev.guarantors.map((g, i) => (i === index ? guarantor : g)),
    }));
  };

  // Remove guarantor
  const removeGuarantor = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      guarantors: prev.guarantors.filter((_, i) => i !== index),
    }));
  };

  // Validate form
  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.member_id) {
      errors.member = "Please select a member";
    }

    if (!formData.principal_amount || formData.principal_amount <= 0) {
      errors.principal = "Please enter a valid principal amount";
    }

    if (formData.interest_rate < 0 || formData.interest_rate > 100) {
      errors.interest = "Interest rate must be between 0 and 100";
    }

    if (!formData.repayment_start_date) {
      errors.repaymentStart = "Please select a repayment start date";
    }

    if (!formData.issued_date) {
      errors.issuedDate = "Please select an issued date";
    }

    if (!formData.issued_by) {
      errors.issuedBy = "Please enter the issuer name";
    }

    if (formData.repayment_start_date && formData.issued_date) {
      if (formData.repayment_start_date < formData.issued_date) {
        errors.repaymentStart =
          "Repayment start date must be after or equal to issued date";
      }
    }

    // Validate guarantors if shown
    if (showGuarantors && formData.guarantors.length > 0) {
      formData.guarantors.forEach((guarantor, index) => {
        if (!guarantor.name || !guarantor.phone) {
          errors[`guarantor_${index}`] =
            "Guarantor name and phone are required";
        }
      });
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle validation
  const handleValidate = async () => {
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      setValidationError("");

      const response = await validateLoanDraft({
        member_id: formData.member_id,
      });

      if (response.valid) {
        setIsValidated(true);
        setSuccessMessage(
          "Loan validation successful! You can now submit the application.",
        );
      }
    } catch (error) {
      setValidationError(
        error instanceof Error ? error.message : "Validation failed",
      );
      setIsValidated(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validateForm() || !isValidated) return;

    try {
      setIsSubmitting(true);
      setValidationError("");

      const loanData = {
        member_id: formData.member_id,
        principal_amount: formData.principal_amount,
        interest_rate: formData.interest_rate,
        loan_issued_date: formData.issued_date,
        issued_by: formData.issued_by,
        repayment_start_date: formData.repayment_start_date,
        reason: formData.loan_purpose,
        guarantors: formData.guarantors,
      };

      const response = await createLoan(loanData);

      setSuccessMessage(
        `Loan application submitted successfully! Loan ID: ${response.loan.loan_id} has been created.`,
      );

      // Reset form
      setTimeout(() => {
        setFormData({
          member_id: "",
          member_name: "",
          member_phone: "",
          principal_amount: 0,
          interest_rate: 17.5,
          loan_purpose: "",
          issued_date: new Date().toISOString().split("T")[0],
          issued_by: "",
          repayment_start_date: "",
          guarantors: [],
          loan_id: "",
        });
        setSelectedMember(null);
        setShowGuarantors(false);
        setIsValidated(false);
        setSuccessMessage("");
      }, 2000);
    } catch (error) {
      setValidationError(
        error instanceof Error
          ? error.message
          : "Failed to submit loan application",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (confirm("Are you sure you want to cancel? All data will be lost.")) {
      window.location.reload();
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Loan Application
            </h1>
            <p className="text-gray-600">
              Create a new loan application for a member
            </p>
          </div>

          {/* Success/Error Messages */}
          {successMessage && (
            <Alert className="mb-6 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {successMessage}
              </AlertDescription>
            </Alert>
          )}

          {validationError && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {validationError}
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Loan Application Form</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Member Details Section */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Member Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="member-search">Member ID *</Label>
                    <MemberAutocomplete
                      onSelect={handleMemberSelect}
                      disabled={isSubmitting}
                      selectedMember={selectedMember}
                    />
                    {formErrors.member && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.member}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="member-name">Member Name</Label>
                    <Input
                      id="member-name"
                      value={formData.member_name}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Will be populated when member is selected"
                    />
                  </div>

                  <div>
                    <Label htmlFor="member-phone">Phone Number</Label>
                    <Input
                      id="member-phone"
                      value={formData.member_phone}
                      readOnly
                      className="bg-gray-50"
                    />
                  </div>
                </div>
              </div>

              <hr className="my-6" />

              {/* Loan Details Section */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Loan Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="loan-id">Loan ID</Label>
                    <Input
                      id="loan-id"
                      value={getPreviewLoanId()}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Will be generated automatically"
                    />
                  </div>

                  <div>
                    <Label htmlFor="principal-amount">Principal Amount *</Label>
                    <MoneyInput
                      id="principal-amount"
                      value={formData.principal_amount}
                      onChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          principal_amount: value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                    {formErrors.principal && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.principal}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="interest-rate">Interest Rate (%) *</Label>
                    <Input
                      id="interest-rate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={formData.interest_rate}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          interest_rate: parseFloat(e.target.value) || 0,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                    {formErrors.interest && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.interest}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="loan-purpose">Loan Purpose</Label>
                    <Textarea
                      id="loan-purpose"
                      value={formData.loan_purpose}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          loan_purpose: e.target.value,
                        }))
                      }
                      placeholder="Describe the purpose of the loan..."
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              <hr className="my-6" />

              {/* Issuance Info Section */}
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  Issuance Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="issued-date">Issued Date *</Label>
                    <Input
                      id="issued-date"
                      type="date"
                      value={formData.issued_date}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          issued_date: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                    {formErrors.issuedDate && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.issuedDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="issued-by">Issued By *</Label>
                    <Input
                      id="issued-by"
                      value={formData.issued_by}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          issued_by: e.target.value,
                        }))
                      }
                      placeholder="Enter issuer name"
                      disabled={isSubmitting}
                    />
                    {formErrors.issuedBy && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.issuedBy}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="repayment-start-date">
                      Repayment Start Date *
                    </Label>
                    <Input
                      id="repayment-start-date"
                      type="date"
                      value={formData.repayment_start_date}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          repayment_start_date: e.target.value,
                        }))
                      }
                      disabled={isSubmitting}
                    />
                    {formErrors.repaymentStart && (
                      <p className="text-red-500 text-sm mt-1">
                        {formErrors.repaymentStart}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <hr className="my-6" />

              {/* Guarantor Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Guarantors</h3>
                  {!showGuarantors && (
                    <Button
                      type="button"
                      onClick={addGuarantor}
                      disabled={isSubmitting}
                      variant="outline"
                    >
                      Add Guarantor
                    </Button>
                  )}
                </div>

                {showGuarantors && formData.guarantors.length > 0 && (
                  <div className="space-y-4">
                    {formData.guarantors.map((guarantor, index) => (
                      <div key={index}>
                        <GuarantorBlock
                          value={guarantor}
                          onChange={(updatedGuarantor) =>
                            updateGuarantor(index, updatedGuarantor)
                          }
                          onRemove={() => removeGuarantor(index)}
                          index={index}
                          disabled={isSubmitting}
                        />
                        {formErrors[`guarantor_${index}`] && (
                          <p className="text-red-500 text-sm mt-1">
                            {formErrors[`guarantor_${index}`]}
                          </p>
                        )}
                      </div>
                    ))}

                    {formData.guarantors.length < 3 && (
                      <Button
                        type="button"
                        onClick={addGuarantor}
                        disabled={isSubmitting}
                        variant="outline"
                      >
                        Add Another Guarantor
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <hr className="my-6" />

              {/* Controls */}
              <div className="flex gap-4 pt-4">
                <Button
                  onClick={handleValidate}
                  disabled={isSubmitting || !formData.member_id}
                  variant="outline"
                >
                  {isSubmitting ? "Validating..." : "Validate"}
                </Button>

                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !isValidated}
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>

                <Button
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  variant="ghost"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
