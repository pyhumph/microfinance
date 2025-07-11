import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Alert, AlertDescription } from "../components/ui/Alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/Select";
import { CheckCircle, AlertCircle, XCircle, Calculator } from "lucide-react";
import { getLoanDetails } from "../components/api/loanApi";

interface PaymentPreview {
  weeks_covered: number[];
  penalties: Array<{ week_no: number; amount: number }>;
  total_due: number;
  excess_refund: number;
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

export default function LoanCollectionPage() {
  const [loanNumber, setLoanNumber] = useState("");
  const [loan, setLoan] = useState<Loan | null>(null);
  const [paymentType, setPaymentType] = useState<"normal" | "double" | "advance" | "penalty">("normal");
  const [selectedWeeks, setSelectedWeeks] = useState<number[]>([]);
  const [amount, setAmount] = useState<number>(0);
  const [collectionDate, setCollectionDate] = useState(new Date().toISOString().split("T")[0]);
  const [collectorName, setCollectorName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [preview, setPreview] = useState<PaymentPreview | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  
  const userRole = localStorage.getItem("userRole") || "loan-officer";

  // Get pending weeks for advance payment
  const getPendingWeeks = () => {
    if (!loan) return [];
    return loan.repayment_schedules
      .filter(schedule => schedule.status === "pending")
      .map(schedule => schedule.week_no);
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
        setError(err instanceof Error ? err.message : "Failed to fetch loan details");
        setLoan(null);
      } finally {
        setIsLoading(false);
      }
    } else {
      setLoan(null);
    }
  };

  // Handle payment type change
  const handlePaymentTypeChange = (type: "normal" | "double" | "advance" | "penalty") => {
    setPaymentType(type);
    setSelectedWeeks([]);
    setAmount(0);
    setPreview(null);
    setShowPreview(false);
  };

  // Handle week selection for advance payment
  const handleWeekSelection = (weekNo: number) => {
    if (selectedWeeks.includes(weekNo)) {
      setSelectedWeeks(selectedWeeks.filter(w => w !== weekNo));
    } else {
      setSelectedWeeks([...selectedWeeks, weekNo]);
    }
  };

  // Calculate amount based on payment type
  const calculateAmount = () => {
    if (!loan) return 0;

    const pendingSchedules = loan.repayment_schedules.filter(s => s.status === "pending");
    
    switch (paymentType) {
      case "normal":
        return pendingSchedules[0]?.weekly_due || 0;
      case "double":
        return (pendingSchedules[0]?.weekly_due || 0) + (pendingSchedules[1]?.weekly_due || 0);
      case "advance":
        return selectedWeeks.reduce((sum, weekNo) => {
          const schedule = loan.repayment_schedules.find(s => s.week_no === weekNo);
          return sum + (schedule?.weekly_due || 0);
        }, 0);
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
    if (paymentType === "normal" || paymentType === "double" || paymentType === "advance") {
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

      // Simulate preview API call
      const previewData: PaymentPreview = {
        weeks_covered: paymentType === "advance" ? selectedWeeks : 
                      paymentType === "double" ? [1, 2] : [1],
        penalties: paymentType === "penalty" ? [
          { week_no: 1, amount: amount * 0.05 }
        ] : [],
        total_due: amount,
        excess_refund: 0,
      };

      setPreview(previewData);
      setShowPreview(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to preview payment");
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

    try {
      setIsLoading(true);
      setError("");

      // Simulate payment submission
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSuccess("Payment recorded successfully!");
      setLoanNumber("");
      setLoan(null);
      setPaymentType("normal");
      setSelectedWeeks([]);
      setAmount(0);
      setPreview(null);
      setShowPreview(false);
      setCollectionDate(new Date().toISOString().split("T")[0]);

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setIsLoading(false);
    }
  };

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
                {/* Loan Number */}
                <div>
                  <Label htmlFor="loan-number">Loan Number *</Label>
                  <Input
                    id="loan-number"
                    value={loanNumber}
                    onChange={(e) => handleLoanNumberChange(e.target.value)}
                    placeholder="Enter loan number"
                    disabled={isLoading}
                  />
                </div>

                {/* Loan Details */}
                {loan && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Loan Details</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Member: {loan.member_name}</div>
                      <div>Principal: Tsh {loan.principal_amount.toFixed(2)}</div>
                      <div>Interest: {loan.interest_rate}%</div>
                      <div>Status: {loan.status}</div>
                    </div>
                  </div>
                )}

                {/* Payment Type */}
                <div>
                  <Label htmlFor="payment-type">Payment Type *</Label>
                  <Select
                    value={paymentType}
                    onValueChange={(value: "normal" | "double" | "advance" | "penalty") => 
                      handlePaymentTypeChange(value)
                    }
                    disabled={isLoading || !loan}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal Payment</SelectItem>
                      <SelectItem value="double">Double Payment</SelectItem>
                      <SelectItem value="advance">Advance Payment</SelectItem>
                      <SelectItem value="penalty">Penalty Payment</SelectItem>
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

                {/* Amount */}
                <div>
                  <Label htmlFor="amount">Amount (Tsh) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(e) => handleAmountChange(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    disabled={isLoading || !loan}
                  />
                  {paymentType === "double" && (
                    <p className="text-sm text-gray-600 mt-1">
                      Must be multiple of weekly payment
                    </p>
                  )}
                </div>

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
                    disabled={isLoading || !loan || !amount}
                    variant="outline"
                  >
                    <Calculator className="h-4 w-4 mr-2" />
                    Preview
                  </Button>
                  
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading || !loan || !amount || !preview}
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
                        Tsh {preview.total_due.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {preview.penalties.length > 0 && (
                    <div>
                      <Label>Penalties</Label>
                      <div className="text-sm text-gray-600">
                        {preview.penalties.map((penalty, index) => (
                          <div key={index}>
                            Week {penalty.week_no}: Tsh {penalty.amount.toFixed(2)}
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