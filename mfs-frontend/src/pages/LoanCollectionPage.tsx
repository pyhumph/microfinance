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
import {
  CheckCircle,
  AlertCircle,
  XCircle,
  Calculator,
  CreditCard,
  User,
  Calendar,
  DollarSign,
} from "lucide-react";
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
  penalty_required: boolean;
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
  const [selectedMember, setSelectedMember] = useState(null);
  const [formDisabled, setFormDisabled] = useState(true);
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
    setIncludePenalty(false);
    setPenaltyAmount(0);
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
    setIncludePenalty(false);
    setPenaltyAmount(0);
    if (loan) {
      const weekly = calculateWeeklyInstallment(
        loan.principal_amount,
        loan.interest_rate,
      );
      if (type === "normal") setAmount(weekly);
      else if (type === "double") setAmount(weekly * 2);
      else if (type === "advance") setAmount(0);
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

  // Submit payment
  const handleSubmit = async () => {
    if (!loan || !amount || !selectedMember) {
      setError("Please select a member and enter an amount");
      return;
    }
    if (amount == null || amount <= 0) {
      setError("Payment amount must be greater than 0");
      return;
    }
    if (preview.penalty_required && !includePenalty) {
      setError(
        "Penalty is required for late payment. Please check 'Add Penalty'.",
      );
      return;
    }
    try {
      setIsLoading(true);
      setError("");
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
      await submitRepayment(loan.loan_id, payload);
      setSuccess("Payment recorded successfully!");
      setLoanNumber("");
      setLoan(null);
      setPaymentType("normal");
      setSelectedWeeks([]);
      setAmount(0);
      setCollectionDate(new Date().toISOString().split("T")[0]);
      setIncludePenalty(false);
      setPenaltyAmount(0);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("notNull Violation") ||
        msg.includes("Payment amount must be greater than 0")
      ) {
        setError("Payment amount must be greater than 0");
      } else {
        setError(msg || "Failed to record payment");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Payment type options
  const paymentTypeOptions = [
    { value: "normal", label: "Normal Payment", icon: CreditCard },
    { value: "double", label: "Double Payment", icon: DollarSign },
    { value: "advance", label: "Advance Payment", icon: Calculator },
  ];

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Loan Payment Collection
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Record loan payments and manage repayment schedules with our
              streamlined collection system
            </p>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <Alert className="mb-6 border-green-200 bg-green-50 shadow-md">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 font-medium">
                {success}
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="mb-6 border-red-200 bg-red-50 shadow-md">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 font-medium">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-6">
            {/* Payment Form */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="bg-gray-400 text-white rounded-t-lg">
                <CardTitle className="text-xl flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Member Search Section */}
                <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Member Selection
                  </h3>
                  <div className="space-y-3">
                    <MemberSearch
                      onMemberSelect={handleMemberSelect}
                      disabled={isLoading}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label
                          htmlFor="member-name"
                          className="text-sm font-medium text-gray-700"
                        >
                          Member Name
                        </Label>
                        <Input
                          id="member-name"
                          value={selectedMember?.name || ""}
                          readOnly
                          disabled
                          className="bg-gray-100 border-gray-300"
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor="loan-number"
                          className="text-sm font-medium text-gray-700"
                        >
                          Loan Number
                        </Label>
                        <Input
                          id="loan-number"
                          value={loanNumber}
                          readOnly
                          disabled
                          className="bg-gray-100 border-gray-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Loan Details */}
                {loan && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-800 mb-3">
                      Loan Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Member:</span>
                        <span className="font-medium">{loan.member_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Principal:</span>
                        <span className="font-medium">
                          Tsh {loan.principal_amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Interest:</span>
                        <span className="font-medium">
                          {loan.interest_rate}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span
                          className={`font-medium px-2 py-1 rounded text-xs ${
                            loan.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {loan.status}
                        </span>
                      </div>
                      <div className="flex justify-between md:col-span-2">
                        <span className="text-gray-600">
                          Weekly Installment:
                        </span>
                        <span className="font-bold text-green-600">
                          Tsh{" "}
                          {calculateWeeklyInstallment(
                            loan.principal_amount,
                            loan.interest_rate,
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Type Selection */}
                <div>
                  <Label
                    htmlFor="payment-type"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Payment Type *
                  </Label>
                  <Select
                    value={paymentType}
                    onValueChange={(value) =>
                      handlePaymentTypeChange(
                        value as "normal" | "double" | "advance",
                      )
                    }
                    disabled={isLoading || !loan || formDisabled}
                  >
                    <SelectTrigger className="bg-white border-gray-300 h-12 text-base">
                      <SelectValue placeholder="Select payment type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-300">
                      {paymentTypeOptions.map((opt) => (
                        <SelectItem
                          key={opt.value}
                          value={opt.value}
                          className="text-gray-900 hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-2">
                            <opt.icon className="h-4 w-4" />
                            {opt.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Week Selection for Advance Payment */}
                {paymentType === "advance" && loan && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Select Weeks to Pay
                    </Label>
                    <div className="grid grid-cols-4 md:grid-cols-6 gap-2 mt-2">
                      {getPendingWeeks().map((weekNo) => (
                        <button
                          key={weekNo}
                          type="button"
                          onClick={() => handleWeekSelection(weekNo)}
                          className={`p-3 text-sm border rounded-lg font-medium transition-all duration-200 ${
                            selectedWeeks.includes(weekNo)
                              ? "bg-blue-500 text-white border-blue-500 shadow-md transform scale-105"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50 hover:border-blue-300"
                          }`}
                        >
                          Week {weekNo}
                        </button>
                      ))}
                    </div>
                    {selectedWeeks.length > 0 && (
                      <p className="text-sm text-blue-600 mt-2">
                        Selected: {selectedWeeks.length} week(s)
                      </p>
                    )}
                  </div>
                )}

                {/* Amount Input */}
                <div>
                  <Label
                    htmlFor="amount"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Amount (Tsh) *
                  </Label>
                  <MoneyInput
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    disabled={isLoading || !loan || formDisabled}
                    min={0}
                    className="w-full h-12 text-base"
                  />
                  {paymentType === "double" && (
                    <p className="text-sm text-gray-600 mt-1">
                      Must be multiple of weekly payment
                    </p>
                  )}
                </div>

                {/* Penalty Section */}
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <input
                      type="checkbox"
                      id="include-penalty"
                      checked={includePenalty}
                      onChange={(e) => setIncludePenalty(e.target.checked)}
                      disabled={isLoading || formDisabled}
                      className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
                    />
                    <Label
                      htmlFor="include-penalty"
                      className="text-sm font-medium text-orange-800"
                    >
                      Add Penalty for Late Payment
                    </Label>
                  </div>
                  {includePenalty && (
                    <div>
                      <Label
                        htmlFor="penalty-amount"
                        className="text-sm font-medium text-gray-700 mb-2 block"
                      >
                        Penalty Amount (Tsh)
                      </Label>
                      <MoneyInput
                        value={penaltyAmount}
                        onChange={setPenaltyAmount}
                        placeholder="10,000"
                        disabled={isLoading || formDisabled}
                        className="w-full h-12"
                      />
                    </div>
                  )}
                </div>

                {/* Date and Collector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="collection-date"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      Collection Date *
                    </Label>
                    <div className="relative">
                      <Input
                        id="collection-date"
                        type="date"
                        value={collectionDate}
                        onChange={(e) => setCollectionDate(e.target.value)}
                        disabled={isLoading}
                        className="h-12 pl-10"
                      />
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                  <div>
                    <Label
                      htmlFor="collector-name"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      Collected By
                    </Label>
                    <Input
                      id="collector-name"
                      value={collectorName}
                      onChange={(e) => setCollectorName(e.target.value)}
                      placeholder="Enter collector name"
                      disabled={isLoading}
                      className="h-12"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button
                    onClick={handleSubmit}
                    disabled={
                      isLoading ||
                      !loan ||
                      !amount ||
                      !selectedMember ||
                      formDisabled
                    }
                    className="flex-1 h-12 text-base bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    {isLoading ? "Processing..." : "Record Payment"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
