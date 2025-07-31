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
  XCircle,
  Calculator,
  CreditCard,
  User,
  Calendar,
  DollarSign,
} from "lucide-react";
import {
  getRepaymentSchedule,
  getActiveLoanForMember,
} from "../components/api/loanApi";
import { MemberSearch } from "../components/lib/MemberSearch";
import { submitRepayment } from "../components/api/loanApi";
import MoneyInput from "../components/shared/MoneyInput";
import type { MemberSearchResult } from "../components/types";

interface RepaymentSchedule {
  week_no: number;
  due_date: string;
  weekly_due: number;
  amount_due: number;
  status: string;
  paid_amount: number;
  paid_date: string | null;
  remaining_balance?: number;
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

// Helper: Find the first unpaid week (current collection week)
function getFirstUnpaidWeek(loan: Loan | null): RepaymentSchedule | null {
  console.log("Loan Schedules:", loan?.repayment_schedules);
  if (!loan) return null;
  return loan.repayment_schedules.find((s) => s.status === "pending") || null;
}

// Helper: Check if a week is overdue
function isWeekOverdue(
  week: RepaymentSchedule | null,
  collectionDate: string,
): boolean {
  if (!week) return false;
  return new Date(collectionDate) > new Date(week.due_date);
}

// Helper: Validate normal payment
function validateNormalPayment(
  loan: Loan | null,
  amount: number,
  collectionDate: string,
  includePenalty: boolean,
  penaltyAmount: number,
): { valid: boolean; error?: string; penaltyRequired: boolean } {
  const week = getFirstUnpaidWeek(loan);
  console.log("Return first unpaid week" + week);
  if (!loan || !week)
    return {
      valid: false,
      error: "No unpaid week found.",
      penaltyRequired: false,
    };
  const overdue = isWeekOverdue(week, collectionDate);
  const weeklyDue = week.weekly_due ?? week.amount_due;
  console.log("Weekly Due", weeklyDue);
  
  // If penalty is included, validate penalty amount
  if (includePenalty && (!penaltyAmount || penaltyAmount <= 0)) {
    return {
      valid: false,
      error: "Penalty amount must be greater than 0 when penalty is included.",
      penaltyRequired: overdue,
    };
  }
  
  // Removed amount matching restriction - allow any amount greater than 0
  if (amount <= 0) {
    return {
      valid: false,
      error: "Amount must be greater than 0.",
      penaltyRequired: overdue,
    };
  }
  return { valid: true, penaltyRequired: overdue };
}

// Helper: Validate double payment
function validateDoublePayment(
  loan: Loan | null,
  selectedWeeks: number[],
  amount: number,
  collectionDate: string,
): { valid: boolean; error?: string } {
  if (!loan) return { valid: false, error: "No loan selected." };
  if (selectedWeeks.length < 2) {
    return {
      valid: false,
      error: "Select at least 2 weeks for double payment.",
    };
  }
  // Always use sorted, up-to-date pending weeks
  const pendingSchedules = loan.repayment_schedules
    .filter((s) => s.status === "pending")
    .sort((a, b) => a.week_no - b.week_no);
  const pendingWeekNos = pendingSchedules.map((s) => s.week_no);
  console.log("[validateDoublePayment] selectedWeeks:", selectedWeeks);
  console.log("[validateDoublePayment] pendingWeekNos:", pendingWeekNos);
  const weeks = pendingSchedules.filter((s) =>
    selectedWeeks.includes(s.week_no),
  );
  if (weeks.length !== selectedWeeks.length) {
    return { valid: false, error: "Invalid week selection." };
  }
  // All selected weeks must be pending
  for (const w of weeks) {
    if (w.status !== "pending") {
      return { valid: false, error: `Week ${w.week_no} is not pending.` };
    }
  }
  // Allow any amount greater than 0 - no matching restriction
  if (amount <= 0) {
    return {
      valid: false,
      error: "Amount must be greater than 0.",
    };
  }
  return { valid: true };
}

// Helper: Validate advance payment
function validateAdvancePayment(
  loan: Loan | null,
  selectedWeeks: number[],
  amount: number,
): { valid: boolean; error?: string } {
  if (!loan) return { valid: false, error: "No loan selected." };
  if (selectedWeeks.length !== 1) {
    return {
      valid: false,
      error: "You can only pay one week at a time for advance payment.",
    };
  }
  const weekNo = selectedWeeks[0];
  const allSchedules = loan.repayment_schedules;
  const week = allSchedules.find((s) => s.week_no === weekNo);
  if (!week) return { valid: false, error: "Selected week not found." };
  
  // Allow any pending week to be paid as advance payment
  if (week.status !== "pending") {
    return {
      valid: false,
      error: "Selected week is not available for payment.",
    };
  }
  
  // Removed amount matching restriction - allow any amount greater than 0
  if (amount <= 0) {
    return {
      valid: false,
      error: "Amount must be greater than 0.",
    };
  }
  return { valid: true };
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
  const [selectedMember, setSelectedMember] =
    useState<MemberSearchResult | null>(null);
  const [formDisabled, setFormDisabled] = useState(true);
  const [includePenalty, setIncludePenalty] = useState(false);
  const [penaltyAmount, setPenaltyAmount] = useState(0);
  const [validationError, setValidationError] = useState("");
  const [penaltyRequired, setPenaltyRequired] = useState(false);

  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Get pending weeks for advance payment
  const getPendingWeeks = () => {
    if (!loan) return [];
    return loan.repayment_schedules
      .filter((schedule) => schedule.status === "pending")
      .map((schedule) => schedule.week_no);
  };

  // Handle member selection and fetch active loan
  const handleMemberSelect = async (member: MemberSearchResult | null) => {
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
        // Fetch repayment schedule and attach
        const schedule = await getRepaymentSchedule(response.loan_id);
        // Map backend data structure to frontend expected structure
        const mappedSchedule: RepaymentSchedule[] = schedule.map(
          (s: any) => ({
            week_no: s.week_no ?? s.week_number ?? 0,
            due_date: s.due_date ?? s.repayment_date ?? "",
            weekly_due: s.weekly_due ?? s.amount_due ?? 0,
            amount_due: s.amount_due ?? 0,
            status: s.status ?? "pending",
            paid_amount: s.paid_amount ?? s.amount_paid ?? 0,
            paid_date: s.paid_date ?? null,
            remaining_balance: s.remaining_balance ?? s.remaining_amount ?? s.total_amount ?? 0,
          }),
        );
        setLoan({
          ...response,
          repayment_schedules: mappedSchedule,
        });
        setLoanNumber(response.loan_id);
        setCollectorName(localStorage.getItem("userName") || "");
        setFormDisabled(false);
        // Calculate weekly payment based on loan total and number of weeks (same as backend)
        const totalWeeks = mappedSchedule.length;
        const weeklyPayment = totalWeeks > 0 ? (response.principal_amount * (1 + response.interest_rate / 100)) / totalWeeks : 0;
        setAmount(weeklyPayment);
      } else {
        setError("No active loan for this member.");
        setFormDisabled(true);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "No active loan for this member.",
      );
      setFormDisabled(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle payment type change
  const handlePaymentTypeChange = (type: "normal" | "double" | "advance") => {
    setPaymentType(type);
    setSelectedWeeks([]);
    // Don't reset penalty - allow it to persist across payment types
    if (loan) {
      // Calculate weekly payment based on loan total and number of weeks (same as backend)
      const totalWeeks = loan.repayment_schedules.length;
      const weeklyPayment = totalWeeks > 0 ? (loan.principal_amount * (1 + loan.interest_rate / 100)) / totalWeeks : 0;
      
      if (type === "normal") setAmount(weeklyPayment);
      else if (type === "double") setAmount(0); // Let user input their own amount
      else if (type === "advance") setAmount(0);
    } else {
      setAmount(0);
    }
  };

  // Handle week selection for double and advance payment
  const handleWeekSelection = (weekNo: number) => {
    let newWeeks;
    if (selectedWeeks.includes(weekNo)) {
      newWeeks = selectedWeeks.filter((w) => w !== weekNo);
    } else {
      // For advance payment, only allow one week
      if (paymentType === "advance") {
        newWeeks = [weekNo];
      } else {
        newWeeks = [...selectedWeeks, weekNo];
      }
    }

    setSelectedWeeks(newWeeks);

    if (paymentType === "advance" && loan) {
      // Calculate weekly payment based on loan total and number of weeks (same as backend)
      const totalWeeks = loan.repayment_schedules.length;
      const weeklyPayment = totalWeeks > 0 ? (loan.principal_amount * (1 + loan.interest_rate / 100)) / totalWeeks : 0;
      const totalDue = weeklyPayment * newWeeks.length;
      setAmount(totalDue);
    }
    // For double payment, don't auto-calculate - let user input their own amount
  };

  // For double payment: handle number of weeks input
  const handleDoubleWeeksInput = (numWeeks: number) => {
    if (!loan) return;
    // Get all pending schedules sorted by week_no
    const pending = loan.repayment_schedules
      .filter((s) => s.status === "pending")
      .sort((a, b) => a.week_no - b.week_no);
    const pendingWeekNos = pending.map((s) => s.week_no);
    // Ensure at least 2 weeks and not more than available pending weeks
    const n = Math.max(2, Math.min(numWeeks, pending.length));
    // Select first n weeks
    const selected = pending.slice(0, n).map((s) => s.week_no);
    setSelectedWeeks(selected);
    
    // Don't auto-calculate amount - let user input their own amount
    // The amount will be divided among selected weeks by the backend
    console.log("[handleDoubleWeeksInput] selected:", selected);
    console.log("[handleDoubleWeeksInput] pendingWeekNos:", pendingWeekNos);
    console.log("[handleDoubleWeeksInput] number of weeks:", n);
  };

  // On amount input change, just set the amount
  const handleAmountChange = (value: number) => {
    setAmount(value);
  };

  // Validation effect
  useEffect(() => {
    setValidationError("");
    setPenaltyRequired(false);
    if (!loan) return;
    if (paymentType === "normal") {
      const result = validateNormalPayment(
        loan,
        amount,
        collectionDate,
        includePenalty,
        penaltyAmount,
      );
      setValidationError(result.error || "");
      setPenaltyRequired(result.penaltyRequired);
    } else if (paymentType === "double") {
      const result = validateDoublePayment(
        loan,
        selectedWeeks,
        amount,
        collectionDate,
      );
      setValidationError(result.error || "");
    } else if (paymentType === "advance") {
      const result = validateAdvancePayment(loan, selectedWeeks, amount);
      setValidationError(result.error || "");
    }
  }, [
    loan,
    amount,
    collectionDate,
    includePenalty,
    penaltyAmount,
    paymentType,
    selectedWeeks,
  ]);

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
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      setIsLoading(true);
      setError("");
      const payload: Record<string, unknown> = {
        amount_paid: amount,
        payment_type: paymentType,
        collection_date: collectionDate,
        collected_by: collectorName,
      };
      if (paymentType === "advance" || paymentType === "double") {
        payload.week_numbers = selectedWeeks;
      }
      if (includePenalty && penaltyAmount > 0) {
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
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || "Failed to record payment");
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

          {(error || validationError) && (
            <Alert className="mb-6 border-red-200 bg-red-50 shadow-md">
              <XCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 font-medium">
                {error || validationError}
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
                          value={selectedMember ? selectedMember.name : ""}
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

                {/* Week Selection for Double and Advance Payment */}
                {paymentType === "double" && loan && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Number of Weeks to Pay (2 or more)
                    </Label>
                    <Input
                      type="number"
                      min={2}
                      max={
                        loan.repayment_schedules.filter(
                          (s) => s.status === "pending",
                        ).length
                      }
                      value={
                        selectedWeeks.length >= 2 ? selectedWeeks.length : 2
                      }
                      onChange={(e) =>
                        handleDoubleWeeksInput(Number(e.target.value))
                      }
                      className="w-32 h-12 text-base"
                      disabled={isLoading || !loan || formDisabled}
                    />
                    {selectedWeeks.length > 0 && (
                      <p className="text-sm text-blue-600 mt-2">
                        Selected: {selectedWeeks.length} week(s)
                        {amount > 0 && (
                          <span> - Amount per week: Tsh {(amount / selectedWeeks.length).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        )}
                      </p>
                    )}
                  </div>
                )}

                {paymentType === "advance" && loan && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Select Week to Pay (Any Pending Week)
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
                        Selected: {selectedWeeks.length} week(s) - Amount: Tsh {amount ? amount.toLocaleString() : "0"}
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
                      Select 2 or more weeks. Enter any amount - it will be divided equally among the selected weeks.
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
                      Add Penalty to this Collection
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
                        placeholder="Enter penalty amount"
                        disabled={isLoading || formDisabled}
                        className="w-full h-12"
                      />
                      <p className="text-sm text-orange-600 mt-1">
                        {penaltyRequired 
                          ? "Penalty is required for overdue payment." 
                          : "Optional penalty for this collection."}
                      </p>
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
                      formDisabled ||
                      !!validationError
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
