import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Textarea } from "../components/ui/Textarea";
import { MemberSearch } from "../components/lib/MemberSearch";
import { RepaymentScheduleTable } from "../components/lib/RepaymentScheduleTable";
import { useLoans } from "../components/hooks/useLoans";
import type {
  EnhancedLoanFormData,
  RepaymentScheduleItem,
  MemberSearchResult,
} from "../components/types";
import { format, addWeeks } from "date-fns";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/Alert";
import { ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { createLoan } from "../components/api/loanApi";
import { 
  Calculator, 
  User, 
  CreditCard, 
  Calendar, 
  FileText, 
  CheckCircle,
  TrendingUp,
  DollarSign,
  Clock,
  MapPin
} from "lucide-react";

const getTodayDateString = () => format(new Date(), "yyyy-MM-dd");

const initialFormData: EnhancedLoanFormData = {
  loanId: "LN001",
  memberId: "",
  memberName: "",
  memberPhone: "",
  memberAddress: "",
  principalAmount: 0,
  interestRate: 17.5,
  totalRepayment: 0,
  processingFee: 0,
  loanIssuedDate: getTodayDateString(),
  issuedBy: "",
  repaymentStartDate: "",
  status: "active",
  reason: "",
  repaymentSchedule: [],
};

const ApproveLoan = () => {
  const { isLoading } = useLoans();
  const [formData, setFormData] =
    useState<EnhancedLoanFormData>(initialFormData);
  const [showRepaymentSchedule, setShowRepaymentSchedule] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const userRole = localStorage.getItem("userRole") || "admin";

  // Generate next loan ID
  useEffect(() => {
    const generateNextLoanId = () => {
      // In a real application, this would be fetched from the backend
      // For now, we'll use a simple counter approach
      const lastId = localStorage.getItem("lastLoanId") || "LN000";
      const lastNumber = parseInt(lastId.replace("LN", ""));
      const nextNumber = lastNumber + 1;
      const newId = `LN${nextNumber.toString().padStart(3, "0")}`;
      setFormData((prev) => ({
        ...prev,
        loanId: newId,
        loanIssuedDate: getTodayDateString(),
      }));
    };

    generateNextLoanId();
  }, []);

  const calculateLoanDetails = () => {
    if (!formData.principalAmount || !formData.repaymentStartDate) return;

    const principal = formData.principalAmount;
    const interest = principal * (formData.interestRate / 100);
    const totalRepayment = principal + interest;
    const processingFee = principal * 0.07; // 7% processing fee

    // Calculate repayment schedule
    const repaymentSchedule: RepaymentScheduleItem[] = [];
    const weeklyPayment = totalRepayment / 20;
    let remainingBalance = totalRepayment;

    for (let i = 0; i < 20; i++) {
      const paymentDate = addWeeks(
        new Date(formData.repaymentStartDate),
        i + 1,
      );
      remainingBalance -= weeklyPayment;

      repaymentSchedule.push({
        weekNo: i + 1,
        repaymentDate: format(paymentDate, "yyyy-MM-dd"),
        amountPaid: weeklyPayment,
        remainingBalance: Math.max(0, remainingBalance),
        totalAmount: totalRepayment,
        status: "pending",
      });
    }

    setFormData((prev) => ({
      ...prev,
      totalRepayment,
      processingFee,
      repaymentSchedule,
    }));
  };

  const handleMemberSelect = (member: MemberSearchResult | null) => {
    if (member) {
      setFormData((prev) => ({
        ...prev,
        memberId: member.member_id,
        memberName: member.name,
        memberPhone: member.phone,
        memberAddress: member.address,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        memberId: "",
        memberName: "",
        memberPhone: "",
        memberAddress: "",
      }));
    }
  };

  const handlePrincipalAmountChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const amount = parseFloat(e.target.value) || 0;
    setFormData((prev) => ({ ...prev, principalAmount: amount }));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setFormData((prev) => ({ ...prev, repaymentStartDate: date }));
  };

  const handleIssuedDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setFormData((prev) => ({ ...prev, loanIssuedDate: date }));
  };

  const handleIssuedByChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const issuedBy = e.target.value;
    setFormData((prev) => ({ ...prev, issuedBy }));
  };

  const handleReasonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const reason = e.target.value;
    setFormData((prev) => ({ ...prev, reason }));
  };

  const validateForm = () => {
    if (!formData.memberId) {
      setFormError("Please select a member");
      return false;
    }
    if (!formData.principalAmount || formData.principalAmount <= 0) {
      setFormError("Please enter a valid principal amount");
      return false;
    }
    if (!formData.repaymentStartDate) {
      setFormError("Please select a repayment start date");
      return false;
    }
    if (!formData.loanIssuedDate) {
      setFormError("Please select a loan issued date");
      return false;
    }
    if (!formData.issuedBy) {
      setFormError("Please enter the name of the issuer");
      return false;
    }
    return true;
  };

  const handleCalculateSchedule = () => {
    if (!validateForm()) return;

    calculateLoanDetails();
    setShowRepaymentSchedule(true);
    setFormError(null);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      // Create loan in backend
      await createLoan({
        member_id: formData.memberId,
        member_name: formData.memberName,
        member_phone: formData.memberPhone,
        principal_amount: formData.principalAmount,
        interest_rate: formData.interestRate,
        loan_issued_date: formData.loanIssuedDate,
        issued_by: formData.issuedBy,
        repayment_start_date: formData.repaymentStartDate,
        reason: formData.reason,
      });

      // Reset form
      setFormData(initialFormData);
      setShowRepaymentSchedule(false);
      setFormError(null);

      // Generate new loan ID
      const currentLoanId = formData.loanId || "LN000";
      const lastNumber = parseInt(currentLoanId.replace("LN", ""));
      const nextNumber = lastNumber + 1;
      const newId = `LN${nextNumber.toString().padStart(3, "0")}`;
      setFormData((prev) => ({ ...prev, loanId: newId }));

      alert("Loan approved and disbursed successfully!");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create loan",
      );
    }
  };

  const formatCurrency = (amount: number) => {
    return `Tsh ${amount.toFixed(2)}`;
  };

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                <CreditCard className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Loan Application
            </h1>
                <p className="text-gray-600 text-lg">
                  Approve and disburse loans to members with confidence
            </p>
              </div>
            </div>
          </div>

          {/* Error Alert */}
          {formError && (
            <Alert variant="destructive" className="mb-6 border-red-200 bg-red-50">
              <ExclamationTriangleIcon className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          {/* Main Form */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Loan Application Details
                  </h2>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Loan ID and Member Search */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="loanId" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-blue-600" />
                          Loan ID
                        </div>
                      </Label>
                <Input
                  id="loanId"
                  value={formData.loanId}
                  readOnly
                        className="bg-gray-50 border-gray-200 text-gray-700 font-mono"
                />
              </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-blue-600" />
                          Search Member
                        </div>
                      </Label>
                <MemberSearch
                  onMemberSelect={handleMemberSelect}
                  disabled={isLoading}
                />
              </div>
              </div>

                  {/* Member Details */}
                  {formData.memberName && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                      <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Member Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                          <Label className="text-sm text-green-700">Member Name</Label>
                          <div className="font-medium text-green-900">{formData.memberName}</div>
              </div>
              <div>
                          <Label className="text-sm text-green-700">Phone Number</Label>
                          <div className="font-medium text-green-900">{formData.memberPhone}</div>
                        </div>
                        <div className="md:col-span-2">
                          <Label className="text-sm text-green-700">Address</Label>
                          <div className="font-medium text-green-900 flex items-start gap-1">
                            <MapPin className="h-4 w-4 mt-0.5 text-green-600" />
                            {formData.memberAddress}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Loan Amount and Interest */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="principalAmount" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-green-600" />
                  Principal Amount (Tsh) *
                        </div>
                </Label>
                <Input
                  id="principalAmount"
                  type="number"
                  value={formData.principalAmount || ""}
                  onChange={handlePrincipalAmountChange}
                  placeholder="0.00"
                  disabled={isLoading}
                        className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

                    <div className="space-y-2">
                      <Label htmlFor="interestRate" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-orange-600" />
                          Interest Rate (%)
                        </div>
                      </Label>
                <Input
                  id="interestRate"
                  value={formData.interestRate}
                  readOnly
                        className="bg-gray-50 border-gray-200 text-gray-700"
                />
                    </div>
              </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="loanIssuedDate" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-purple-600" />
                          Loan Issued Date *
                        </div>
                      </Label>
                <Input
                  id="loanIssuedDate"
                  type="date"
                  value={formData.loanIssuedDate}
                  onChange={handleIssuedDateChange}
                  disabled={isLoading}
                  min={getTodayDateString()}
                  max={getTodayDateString()}
                        className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

                    <div className="space-y-2">
                      <Label htmlFor="repaymentStartDate" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-purple-600" />
                          Repayment Start Date *
              </div>
                </Label>
                <Input
                  id="repaymentStartDate"
                  type="date"
                  value={formData.repaymentStartDate}
                  onChange={handleDateChange}
                  disabled={isLoading}
                        className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Issued By and Reason */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="issuedBy" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-indigo-600" />
                          Issued By *
                        </div>
                      </Label>
                      <Input
                        id="issuedBy"
                        value={formData.issuedBy}
                        onChange={handleIssuedByChange}
                        placeholder="Enter issuer name"
                        disabled={isLoading}
                        className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

                    <div className="space-y-2">
                      <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-indigo-600" />
                          Reason for Loan
                        </div>
                      </Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={handleReasonChange}
                  placeholder="Business expansion, education, etc."
                  disabled={isLoading}
                        className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                        rows={3}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleCalculateSchedule}
                disabled={
                  isLoading ||
                  !formData.principalAmount ||
                  !formData.repaymentStartDate
                }
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl flex items-center gap-2"
              >
                      <Calculator className="h-4 w-4" />
                Calculate Repayment Schedule
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading || !showRepaymentSchedule}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl flex items-center gap-2"
              >
                      <CheckCircle className="h-4 w-4" />
                {isLoading ? "Processing..." : "Approve & Disburse"}
              </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Summary */}
            <div className="space-y-6">
              {/* Loan Summary Card */}
              {formData.principalAmount > 0 && (
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <Calculator className="h-5 w-5" />
                      Loan Summary
                    </h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Principal Amount</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(formData.principalAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-blue-600">Processing Fee (7%)</span>
                      <span className="font-semibold text-blue-900">
                        {formatCurrency(formData.processingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <span className="text-orange-600">Interest (17.5%)</span>
                      <span className="font-semibold text-orange-900">
                        {formatCurrency(
                          formData.principalAmount * (formData.interestRate / 100),
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border-2 border-green-200">
                      <span className="text-green-700 font-semibold">Total Repayment</span>
                      <span className="font-bold text-green-900 text-lg">
                        {formatCurrency(formData.totalRepayment)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Quick Stats
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Weekly Payment</span>
                    <span className="font-semibold text-gray-900">
                      {formData.totalRepayment > 0 ? formatCurrency(formData.totalRepayment / 20) : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-semibold text-gray-900">20 weeks</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Interest Rate</span>
                    <span className="font-semibold text-gray-900">{formData.interestRate}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Repayment Schedule */}
          {showRepaymentSchedule && formData.repaymentSchedule.length > 0 && (
            <div className="mt-8">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4">
                  <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Repayment Schedule
                  </h3>
                </div>
                <div className="p-6">
              <RepaymentScheduleTable
                loanId={formData.loanId}
                memberId={formData.memberId}
                memberName={formData.memberName}
                memberPhone={formData.memberPhone}
                repaymentSchedule={formData.repaymentSchedule}
                principalAmount={formData.principalAmount}
                totalRepayment={formData.totalRepayment}
                processingFee={formData.processingFee}
                issuedDate={formData.loanIssuedDate}
                issuedBy={formData.issuedBy}
                repaymentStartDate={formData.repaymentStartDate}
              />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ApproveLoan;

