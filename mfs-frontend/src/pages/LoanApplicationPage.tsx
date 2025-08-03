import { useState, useEffect } from "react";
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
import {
  CheckCircle,
  AlertCircle,
  XCircle,
  User,
  DollarSign,
  Calendar,
  Users,
  FileText,
  Shield,
  Calculator,
} from "lucide-react";
import MemberAutocomplete from "../components/shared/MemberAutocomplete";
import GuarantorBlock from "../components/shared/GuarantorBlock";
import MoneyInput from "../components/shared/MoneyInput";
import { createLoan, getNextLoanId } from "../components/api/loanApi";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";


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
    interest_rate: 0,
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

  // Calculate interest amount, processing fee, and TOL
  const calculateLoanDetails = () => {
    if (formData.principal_amount > 0 && formData.interest_rate > 0) {
      const interestAmount =
        formData.principal_amount * (formData.interest_rate / 100);
      const processingFee = formData.principal_amount * 0.07; // 7% processing fee
      const tol = formData.principal_amount + interestAmount + processingFee;
      return {
        interestAmount: parseFloat(interestAmount.toFixed(4)),
        processingFee: parseFloat(processingFee.toFixed(2)),
        tol: parseFloat(tol.toFixed(2)),
      };
    }
    return { interestAmount: 0, processingFee: 0, tol: 0 };
  };

  const { interestAmount, processingFee, tol } = calculateLoanDetails();

  const [showGuarantors, setShowGuarantors] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const userRole = getUserRole() || "admin";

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

    if (!formData.interest_rate || formData.interest_rate <= 0) {
      errors.interest = "Please enter a valid interest rate";
    }

    if (formData.interest_rate > 100) {
      errors.interest = "Interest rate cannot exceed 100%";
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

  // Handle submit
  const handleSubmit = async () => {
    if (!validateForm()) return;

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
          interest_rate: 0,
          loan_purpose: "",
          issued_date: new Date().toISOString().split("T")[0],
          issued_by: "",
          repayment_start_date: "",
          guarantors: [],
          loan_id: "",
        });
        setSelectedMember(null);
        setShowGuarantors(false);
        setSuccessMessage("");
      }, 2000);
    } catch (error) {
      if (error.response && error.response.status === 409) {
        setValidationError(
          "This member already has an active loan. Please complete or close the existing loan before creating a new one.",
        );
      } else {
        setValidationError(
          "Failed to create loan. Please check your input and try again.",
        );
      }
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6">
        <div className="max-w-5xl mx-auto">
          {/* Modern Header */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-3">
              Loan Application
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Create a comprehensive loan application with automated validation
              and processing
            </p>
          </div>

          {/* Success/Error Messages */}
          {successMessage && (
            <Alert className="mb-8 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <AlertDescription className="text-green-800 font-medium">
                {successMessage}
              </AlertDescription>
            </Alert>
          )}

          {validationError && (
            <Alert className="mb-8 border-red-200 bg-gradient-to-r from-red-50 to-rose-50 shadow-lg">
              <XCircle className="h-5 w-5 text-red-600" />
              <AlertDescription className="text-red-800 font-medium">
                {validationError}
              </AlertDescription>
            </Alert>
          )}

          {/* Main Form Container */}
          <div className="">
            {/* Member Details Section */}
            <Card className="border-0 shadow-xl bg-white/70">
              <CardHeader className="bg-gray-400 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <User className="h-6 w-6" />
                  Member Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1">
                    <Label
                      htmlFor="member-search"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Select Member *
                    </Label>
                    <MemberAutocomplete
                      onSelect={handleMemberSelect}
                      disabled={isSubmitting}
                      selectedMember={selectedMember}
                    />
                    {formErrors.member && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {formErrors.member}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label
                      htmlFor="member-name"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Member Name
                    </Label>
                    <Input
                      id="member-name"
                      value={formData.member_name}
                      readOnly
                      className="bg-gray-50/50 border-gray-200 h-12 text-gray-600"
                      placeholder="Auto-populated when member is selected"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="member-phone"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Phone Number
                    </Label>
                    <Input
                      id="member-phone"
                      value={formData.member_phone}
                      readOnly
                      className="bg-gray-50/50 border-gray-200 h-12 text-gray-600"
                      placeholder="Auto-populated"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loan Details Section */}
            <Card className="border-0 shadow-xl bg-white/70 ">
              <CardHeader className="bg-gray-400 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <DollarSign className="h-6 w-6" />
                  Loan Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <Label
                      htmlFor="loan-id"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Loan ID
                    </Label>
                    <Input
                      id="loan-id"
                      value={getPreviewLoanId()}
                      readOnly
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 h-12 font-mono text-blue-800"
                      placeholder="Auto-generated"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="principal-amount"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Principal Amount *
                    </Label>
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
                      className="h-12 text-lg"
                    />
                    {formErrors.principal && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {formErrors.principal}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label
                      htmlFor="interest-rate"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Interest Rate (%) *
                    </Label>
                    <Input
                      id="interest-rate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={formData.interest_rate || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          interest_rate: parseFloat(e.target.value) || 0,
                        }))
                      }
                      disabled={isSubmitting}
                      className="h-12 text-lg"
                      placeholder="Enter interest rate"
                    />
                    {formErrors.interest && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {formErrors.interest}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label
                      htmlFor="loan-purpose"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Loan Purpose
                    </Label>
                    <Textarea
                      id="loan-purpose"
                      value={formData.loan_purpose}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          loan_purpose: e.target.value,
                        }))
                      }
                      placeholder="Describe the purpose of the loan in detail..."
                      disabled={isSubmitting}
                      className="min-h-[80px] resize-none"
                    />
                  </div>
                </div>

                {/* Loan Calculation Display */}
                {formData.principal_amount > 0 &&
                  formData.interest_rate > 0 && (
                    <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-2 mb-4">
                        <Calculator className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-blue-800">
                          Loan Calculation Summary
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="text-center p-4 bg-white rounded-lg border border-blue-100">
                          <div className="text-2xl font-bold text-blue-600">
                            Tsh {formData.principal_amount.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Principal Amount
                          </div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg border border-orange-100">
                          <div className="text-2xl font-bold text-orange-600">
                            Tsh {processingFee.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Processing Fee (7%)
                          </div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg border border-green-100">
                          <div className="text-2xl font-bold text-green-600">
                            Tsh {interestAmount.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Interest Amount
                          </div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg border border-purple-100">
                          <div className="text-2xl font-bold text-purple-600">
                            Tsh {tol.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Total Amount (TOL)
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
              </CardContent>
            </Card>

            {/* Issuance Information Section */}
            <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-sm">
              <CardHeader className="bg-gray-400  text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <Calendar className="h-6 w-6" />
                  Issuance Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div>
                    <Label
                      htmlFor="issued-date"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Issued Date *
                    </Label>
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
                      className="h-12"
                    />
                    {formErrors.issuedDate && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {formErrors.issuedDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label
                      htmlFor="issued-by"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
                      Issued By *
                    </Label>
                    <Input
                      id="issued-by"
                      value={formData.issued_by}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          issued_by: e.target.value,
                        }))
                      }
                      placeholder="Enter the name of the issuing officer"
                      disabled={isSubmitting}
                      className="h-12"
                    />
                    {formErrors.issuedBy && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {formErrors.issuedBy}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label
                      htmlFor="repayment-start-date"
                      className="text-base font-semibold text-gray-700 mb-3 block"
                    >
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
                      className="h-12"
                    />
                    {formErrors.repaymentStart && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {formErrors.repaymentStart}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guarantor Section */}
            <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-sm">
              <CardHeader className="bg-gray-400 text-white rounded-t-lg">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xl">
                    <Shield className="h-6 w-6" />
                    Guarantors
                  </div>
                  {!showGuarantors && (
                    <Button
                      type="button"
                      onClick={addGuarantor}
                      disabled={isSubmitting}
                      variant="outline"
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Add Guarantor
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                {showGuarantors && formData.guarantors.length > 0 ? (
                  <div className="space-y-6">
                    {formData.guarantors.map((guarantor, index) => (
                      <div key={index} className="relative">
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
                          <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                            <AlertCircle className="h-4 w-4" />
                            {formErrors[`guarantor_${index}`]}
                          </p>
                        )}
                      </div>
                    ))}

                    {formData.guarantors.length < 3 && (
                      <div className="text-center pt-4">
                        <Button
                          type="button"
                          onClick={addGuarantor}
                          disabled={isSubmitting}
                          variant="outline"
                          className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 text-blue-700 hover:from-blue-100 hover:to-indigo-100"
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Add Another Guarantor
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg mb-4">No guarantors added yet</p>
                    <Button
                      type="button"
                      onClick={addGuarantor}
                      disabled={isSubmitting}
                      variant="outline"
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 text-blue-700 hover:from-blue-100 hover:to-indigo-100"
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Add First Guarantor
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    onClick={handleSubmit}
                    disabled={
                      isSubmitting ||
                      !formData.member_id ||
                      !formData.principal_amount ||
                      !formData.interest_rate
                    }
                    className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <FileText className="h-5 w-5 mr-3" />
                        Submit Application
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    variant="ghost"
                    className="h-14 px-8 text-lg font-semibold text-gray-600 hover:text-gray-800 hover:bg-gray-100"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
  );
}
