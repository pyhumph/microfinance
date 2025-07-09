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

const getTodayDateString = () => format(new Date(), "yyyy-MM-dd");

const initialFormData: EnhancedLoanFormData = {
  loanId: "",
  memberId: "",
  memberName: "",
  memberPhone: "",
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
  const [selectedMember, setSelectedMember] =
    useState<MemberSearchResult | null>(null);
  const [showRepaymentSchedule, setShowRepaymentSchedule] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const userRole = localStorage.getItem("userRole") || "admin";

  // Generate next loan ID
  useEffect(() => {
    const generateNextLoanId = () => {
      // In a real application, this would be fetched from the backend
      // For now, we'll use a simple counter approach
      const lastId = localStorage.getItem("lastLoanId") || "LID000";
      const lastNumber = parseInt(lastId.replace("LID", ""));
      const nextNumber = lastNumber + 1;
      const newId = `LID${nextNumber.toString().padStart(3, "0")}`;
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
    setSelectedMember(member);
    if (member) {
      setFormData((prev) => ({
        ...prev,
        memberId: member.member_id,
        memberName: member.name,
        memberPhone: member.phone,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        memberId: "",
        memberName: "",
        memberPhone: "",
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
      setSelectedMember(null);
      setShowRepaymentSchedule(false);
      setFormError(null);

      // Generate new loan ID
      const lastNumber = parseInt(formData.loanId.replace("LID", ""));
      const nextNumber = lastNumber + 1;
      const newId = `LID${nextNumber.toString().padStart(3, "0")}`;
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
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Loan Application Form
          </h1>
        </div>

        {formError && (
          <Alert variant="destructive">
            <ExclamationTriangleIcon className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Loan Disbursement Form</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="loanId">Loan ID</Label>
                <Input
                  id="loanId"
                  value={formData.loanId}
                  readOnly
                  className="bg-gray-50"
                />
              </div>

              <div>
                <MemberSearch
                  onMemberSelect={handleMemberSelect}
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="memberName">Member Name</Label>
                <Input
                  id="memberName"
                  value={formData.memberName}
                  readOnly
                  className="bg-gray-50"
                />
              </div>

              <div>
                <Label htmlFor="memberPhone">Phone Number</Label>
                <Input
                  id="memberPhone"
                  value={formData.memberPhone}
                  readOnly
                  className="bg-gray-50"
                />
              </div>

              <div>
                <Label htmlFor="principalAmount">
                  Principal Amount (Tsh) *
                </Label>
                <Input
                  id="principalAmount"
                  type="number"
                  value={formData.principalAmount || ""}
                  onChange={handlePrincipalAmountChange}
                  placeholder="0.00"
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="interestRate">Interest Rate (%)</Label>
                <Input
                  id="interestRate"
                  value={formData.interestRate}
                  readOnly
                  className="bg-gray-50"
                />
              </div>

              <div>
                <Label htmlFor="loanIssuedDate">Loan Issued Date *</Label>
                <Input
                  id="loanIssuedDate"
                  type="date"
                  value={formData.loanIssuedDate}
                  onChange={handleIssuedDateChange}
                  disabled={isLoading}
                  min={getTodayDateString()}
                  max={getTodayDateString()}
                />
              </div>

              <div>
                <Label htmlFor="issuedBy">Issued By *</Label>
                <Input
                  id="issuedBy"
                  value={formData.issuedBy}
                  onChange={handleIssuedByChange}
                  placeholder="Enter issuer name"
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="repaymentStartDate">
                  Repayment Start Date *
                </Label>
                <Input
                  id="repaymentStartDate"
                  type="date"
                  value={formData.repaymentStartDate}
                  onChange={handleDateChange}
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="reason">Reason for Loan</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={handleReasonChange}
                  placeholder="Business expansion, education, etc."
                  disabled={isLoading}
                />
              </div>
            </div>

            {formData.principalAmount > 0 && (
              <div className="mt-6 p-4 border rounded-lg bg-gray-50">
                <h3 className="font-medium mb-4">Loan Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label>Principal Amount</Label>
                    <div className="font-medium">
                      {formatCurrency(formData.principalAmount)}
                    </div>
                  </div>
                  <div>
                    <Label>Processing Fee (7%)</Label>
                    <div className="font-medium">
                      {formatCurrency(formData.processingFee)}
                    </div>
                  </div>
                  <div>
                    <Label>Interest (17.5%)</Label>
                    <div className="font-medium">
                      {formatCurrency(
                        formData.principalAmount *
                          (formData.interestRate / 100),
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Total Repayment</Label>
                    <div className="font-medium">
                      {formatCurrency(formData.totalRepayment)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleCalculateSchedule}
                disabled={
                  isLoading ||
                  !formData.principalAmount ||
                  !formData.repaymentStartDate
                }
              >
                Calculate Repayment Schedule
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading || !showRepaymentSchedule}
              >
                {isLoading ? "Processing..." : "Approve & Disburse"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {showRepaymentSchedule && formData.repaymentSchedule.length > 0 && (
          <Card>
            <CardContent className="pt-6">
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
              />
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default ApproveLoan;

