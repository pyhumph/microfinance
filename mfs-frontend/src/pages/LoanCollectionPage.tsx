import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Alert, AlertDescription } from "../components/ui/Alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/Select";
import { CheckCircle, AlertCircle, XCircle, Calculator } from "lucide-react";
import { getLoanDetails } from "../components/api/loanApi";
import { MemberSearch } from "../components/lib/MemberSearch";
import {
  getActiveLoanForMember,
  previewRepayment,
  submitRepayment,
} from "../components/api/loanApi";
import MoneyInput from "../components/shared/MoneyInput";

interface PaymentPreview {
  weeks_covered: number[];
  penalties: Array<{ week_no: number; amount: number }>;
  total_due: number;
  excess_refund: number;
  penalty_required: boolean; // Added for penalty requirement
}

interface RepaymentSchedule {
  week_no: number;
  due_date: string;
  weekly_due: number;
  status: string;
  paid_amount: number;
  paid_date: string | null;
}

interface Loan {
  loan_id: string;
  member_id: string;
  member_name: string;
  principal_amount: number;
  interest_rate: number;
  status: string;
  repayment_schedules: RepaymentSchedule[];
}

// Helper to calculate flat rate weekly installment
function calculateWeeklyInstallment(
  principal: number,
  interestRate: number,
  weeks: number = 20,
) {
  const interest = principal * (interestRate / 100);
  return (principal + interest) / weeks;
}

export default function LoanCollectionPage() {
  const [loanNumber, setLoanNumber] = useState("");
  const [loan, setLoan] = useState<Loan | null>(null);
  const [paymentType, setPaymentType] = useState<
    "normal" | "double" | "advance" | "penalty"
  >("normal");
  const [selectedWeeks, setSelectedWeeks] = useState<number[]>([]);
  const [amount, setAmount] = useState<number>(0);
  const [collectionDate, setCollectionDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [collectorName, setCollectorName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [preview, setPreview] = useState<PaymentPreview | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formDisabled, setFormDisabled] = useState(true);
  // Add state for penalty checkbox
  const [includePenalty, setIncludePenalty] = useState(false);
  const [penaltyAmount, setPenaltyAmount] = useState(0);

  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Get pending weeks for advance payment
  const getPendingWeeks = () => {
    if (!loan) return [];
    return loan.repayment_schedules
      .filter((schedule) => schedule.status === "pending")
      .map((schedule) => schedule.week_no);
  };

  // Handle member selection and fetch active loan
  const handleMemberSelect = async (member) => {
    setSelectedMember(member);
    setLoan(null);
    setLoanNumber("");
    setError("");
    setSuccess("");
    setAmount(0);
    setPreview(null);
    setShowPreview(false);
    setIncludePenalty(false); // Reset penalty checkbox
    setPenaltyAmount(0); // Reset penalty amount
    if (!member) {
      setFormDisabled(true);
      return;
    }
    try {
      setIsLoading(true);
      const response = await getActiveLoanForMember(member.member_id);
      if (response && response.loan_id) {
        setLoan(response);
        setLoanNumber(response.loan_id);
        setCollectorName(localStorage.getItem("userName") || "");
        setFormDisabled(false);
        // Auto-fill amount for normal payment
        setAmount(
          calculateWeeklyInstallment(
            response.principal_amount,
            response.interest_rate,
          ),
        );
      } else {
        setError("No active loan for this member.");
        setFormDisabled(true);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No active loan for this member.",
      );
      setFormDisabled(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle loan number change
  const handleLoanNumberChange = async (value: string) => {
    setLoanNumber(value);
    if (value) {
      try {
        setIsLoading(true);
        setError("");
        const response = await getLoanDetails(value);
        setLoan(response.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch loan details",
        );
        setLoan(null);
      } finally {
        setIsLoading(false);
      }
    } else {
      setLoan(null);
    }
  };

  // Handle payment type change
  const handlePaymentTypeChange = (type: "normal" | "double" | "advance") => {
    setPaymentType(type);
    setSelectedWeeks([]);
    setPreview(null);
    setShowPreview(false);
    setIncludePenalty(false); // Reset penalty checkbox
    setPenaltyAmount(0); // Reset penalty amount
    if (loan) {
      const weekly = calculateWeeklyInstallment(
        loan.principal_amount,
        loan.interest_rate,
      );
      if (type === "normal") setAmount(weekly);
      else if (type === "double") setAmount(weekly * 2);
      else if (type === "advance") setAmount(0); // User will select weeks
    } else {
      setAmount(0);
    }
  };

  // Handle week selection for advance payment
  const handleWeekSelection = (weekNo: number) => {
    let newWeeks;
    if (selectedWeeks.includes(weekNo)) {
      newWeeks = selectedWeeks.filter((w) => w !== weekNo);
    } else {
      newWeeks = [...selectedWeeks, weekNo];
    }
    setSelectedWeeks(newWeeks);
    if (paymentType === "advance" && loan) {
      const weekly = calculateWeeklyInstallment(
        loan.principal_amount,
        loan.interest_rate,
      );
      setAmount(weekly * newWeeks.length);
    }
  };

  // Calculate amount based on payment type
  const calculateAmount = () => {
    if (!loan) return 0;
    const weeklyInstallment = calculateWeeklyInstallment(
      loan.principal_amount,
      loan.interest_rate,
    );
    switch (paymentType) {
      case "normal":
        return weeklyInstallment;
      case "double":
        return weeklyInstallment * 2;
      case "advance":
        return weeklyInstallment * selectedWeeks.length;
      case "penalty":
        // For penalty, we'll let the user enter the amount manually
        return amount;
      default:
        return 0;
    }
  };

  // Handle amount change
  const handleAmountChange = (value: number) => {
    setAmount(value);
    if (
      paymentType === "normal" ||
      paymentType === "double" ||
      paymentType === "advance"
    ) {
      setAmount(calculateAmount());
    }
  };

  // Preview payment
  const handlePreview = async () => {
    if (!loan || !amount) {
      setError("Please enter a valid amount");
      return;
    }
    try {
      setIsLoading(true);
      setError("");
      setShowPreview(false);
      setPreview(null);
      // Build payload for preview
      const payload: any = {
        loan_id: loan.loan_id,
        amount,
        payment_type: paymentType,
        collection_date: collectionDate,
      };
      if (paymentType === "advance") {
        payload.selected_week = selectedWeeks;
      }
      if (includePenalty) {
        payload.penalty_amount = penaltyAmount;
      }
      // Call backend preview
      const previewData = await previewRepayment(payload);
      setPreview(previewData);
      setShowPreview(true);
      setError(previewData.warning || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to preview payment",
      );
      setShowPreview(false);
      setPreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Submit payment
  const handleSubmit = async () => {
    if (!loan || !amount || !preview) {
      setError("Please preview the payment first");
      return;
    }
    if (amount == null || amount <= 0) {
      setError("Payment amount must be greater than 0");
      return;
    }
    // Penalty validation
    if (preview.penalty_required && !includePenalty) {
      setError(
        "Penalty is required for late payment. Please check 'Add Penalty'.",
      );
      return;
    }
    try {
      setIsLoading(true);
      setError("");
      // Build payload for submission
      const payload: any = {
        amount,
        payment_type: paymentType,
        collection_date: collectionDate,
        collected_by: collectorName,
        include_penalty: includePenalty,
      };
      if (paymentType === "advance") {
        payload.selected_week = selectedWeeks;
      }
      if (includePenalty) {
        payload.penalty_amount = penaltyAmount;
      }
      // Call backend submit
      await submitRepayment(loan.loan_id, payload);
      setSuccess("Payment recorded successfully!");
      setLoanNumber("");
      setLoan(null);
      setPaymentType("normal");
      setSelectedWeeks([]);
      setAmount(0);
      setPreview(null);
      setShowPreview(false);
      setCollectionDate(new Date().toISOString().split("T")[0]);
      setIncludePenalty(false);
      setPenaltyAmount(0);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("notNull Violation") || msg.includes("Payment amount must be greater than 0")) {
        setError("Payment amount must be greater than 0");
      } else {
        setError(msg || "Failed to record payment");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Payment type options (dropdown)
  const paymentTypeOptions = [
    { value: "normal", label: "Normal Payment" },
    { value: "double", label: "Double Payment" },
    { value: "advance", label: "Advance Payment" },
  ];

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Loan Payment Collection
            </h1>
            <p className="text-gray-600">
              Record loan payments and manage repayment schedules
            </p>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <Alert className="mb-6 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {success}
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Payment Form */}
            <Card>
              <CardHeader>
                <CardTitle>Record Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Member Search */}
                <div>
                  <MemberSearch
                    onMemberSelect={handleMemberSelect}
                    disabled={isLoading}
                  />
                </div>
                {/* Member Name (read-only) */}
                <div>
                  <Label htmlFor="member-name">Member Name</Label>
                  <Input
                    id="member-name"
                    value={selectedMember?.name || ""}
                    readOnly
                    disabled
                  />
                </div>
                {/* Loan Number (read-only) */}
                <div>
                  <Label htmlFor="loan-number">Loan Number</Label>
                  <Input
                    id="loan-number"
                    value={loanNumber}
                    readOnly
                    disabled
                  />
                </div>
                {/* Loan Details */}
                {loan && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Loan Details</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Member: {loan.member_name}</div>
                      <div>
                        Principal: Tsh {loan.principal_amount.toLocaleString()}
                      </div>
                      <div>Interest: {loan.interest_rate}%</div>
                      <div>Status: {loan.status}</div>
                      <div>
                        Weekly Installment: Tsh{" "}
                        {calculateWeeklyInstallment(
                          loan.principal_amount,
                          loan.interest_rate,
                        ).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                    </div>
                  </div>
                )}
                {/* Payment Type Dropdown */}
                <div>
                  <Label htmlFor="payment-type">Payment Type *</Label>
                  <Select
                    value={paymentType}
                    onValueChange={(value) =>
                      handlePaymentTypeChange(
                        value as "normal" | "double" | "advance",
                      )
                    }
                    disabled={isLoading || !loan || formDisabled}
                  >
                    <SelectTrigger className="bg-white border-gray-400 text-gray-900">
                      <SelectValue placeholder="Select payment type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white text-gray-900 border border-gray-400">
                      {paymentTypeOptions.map((opt) => (
                        <SelectItem
                          key={opt.value}
                          value={opt.value}
                          className="text-gray-900"
                        >
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Week Selection for Advance Payment */}
                {paymentType === "advance" && loan && (
                  <div>
                    <Label>Select Weeks to Pay</Label>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {getPendingWeeks().map((weekNo) => (
                        <button
                          key={weekNo}
                          type="button"
                          onClick={() => handleWeekSelection(weekNo)}
                          className={`p-2 text-sm border rounded ${
                            selectedWeeks.includes(weekNo)
                              ? "bg-blue-500 text-white border-blue-500"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          Week {weekNo}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {/* Amount (MoneyInput) */}
                <div>
                  <Label htmlFor="amount">Amount (Tsh) *</Label>
                  <MoneyInput
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    disabled={isLoading || !loan || formDisabled}
                    min={0}
                    className="w-full"
                  />
                  {paymentType === "double" && (
                    <p className="text-sm text-gray-600 mt-1">
                      Must be multiple of weekly payment
                    </p>
                  )}
                </div>
                {/* Penalty Checkbox */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="include-penalty"
                    checked={includePenalty}
                    onChange={(e) => setIncludePenalty(e.target.checked)}
                    disabled={isLoading || formDisabled}
                  />
                  <Label htmlFor="include-penalty">Add Penalty</Label>
                </div>
                {/* Penalty Amount Input (only if checked) */}
                {includePenalty && (
                  <div>
                    <Label htmlFor="penalty-amount">Penalty Amount (Tsh)</Label>
                    <MoneyInput
                      value={penaltyAmount}
                      onChange={setPenaltyAmount}
                      placeholder="10,000"
                      disabled={isLoading || formDisabled}
                      className="w-full"
                    />
                  </div>
                )}
                {/* Collection Date */}
                <div>
                  <Label htmlFor="collection-date">Collection Date *</Label>
                  <Input
                    id="collection-date"
                    type="date"
                    value={collectionDate}
                    onChange={(e) => setCollectionDate(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                {/* Collector Name */}
                <div>
                  <Label htmlFor="collector-name">Collected By</Label>
                  <Input
                    id="collector-name"
                    value={collectorName}
                    onChange={(e) => setCollectorName(e.target.value)}
                    placeholder="Enter collector name"
                    disabled={isLoading}
                  />
                </div>
                {/* Action Buttons */}
                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={handlePreview}
                    disabled={isLoading || !loan || !amount || formDisabled}
                    variant="outline"
                  >
                    <Calculator className="h-4 w-4 mr-2" />
                    Preview
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={
                      isLoading || !loan || !amount || !preview || formDisabled
                    }
                  >
                    {isLoading ? "Processing..." : "Record Payment"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Preview Card */}
            {showPreview && preview && (
              <Card>
                <CardHeader>
                  <CardTitle>Payment Preview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Weeks Covered</Label>
                      <div className="text-sm text-gray-600">
                        {preview.weeks_covered.join(", ")}
                      </div>
                    </div>

                    <div>
                      <Label>Total Due</Label>
                      <div className="text-lg font-semibold">
                        Tsh{" "}
                        {typeof preview.total_due === "number"
                          ? preview.total_due.toFixed(2)
                          : "0.00"}
                      </div>
                    </div>
                  </div>

                  {preview.penalties.length > 0 && (
                    <div>
                      <Label>Penalties</Label>
                      <div className="text-sm text-gray-600">
                        {preview.penalties.map((penalty, index) => (
                          <div key={index}>
                            Week {penalty.week_no}: Tsh{" "}
                            {penalty.amount.toFixed(2)}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {preview.excess_refund > 0 && (
                    <div>
                      <Label>Excess Refund</Label>
                      <div className="text-lg font-semibold text-green-600">
                        Tsh {preview.excess_refund.toFixed(2)}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
