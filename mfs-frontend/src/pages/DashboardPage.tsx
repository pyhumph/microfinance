import { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { TrendingUp, TrendingDown, DollarSign, Users, AlertTriangle, CheckCircle, Clock, BarChart3 } from "lucide-react";
import DateRangePicker from "../components/shared/DateRangePicker";

interface DashboardData {
  paymentsDueToday: number;
  overdueBorrowers: number;
  penaltiesCollected: number;
  amountCollected: number;
  amountDisbursed: number;
  profit: number;
  portfolioAtRisk: number;
  repaymentRate: number;
  averageLoanSize: number;
  defaultRate: number;
  recentPayments: Array<{
    id: string;
    member_name: string;
    amount: number;
    date: string;
  }>;
  recentLoans: Array<{
    id: string;
    member_name: string;
    amount: number;
    date: string;
  }>;
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    paymentsDueToday: 0,
    overdueBorrowers: 0,
    penaltiesCollected: 0,
    amountCollected: 0,
    amountDisbursed: 0,
    profit: 0,
    portfolioAtRisk: 0,
    repaymentRate: 0,
    averageLoanSize: 0,
    defaultRate: 0,
    recentPayments: [],
    recentLoans: [],
  });
  
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const userRole = localStorage.getItem("userRole") || "admin";

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, [dateRange]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      // Simulate API call - replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - replace with actual API response
      setDashboardData({
        paymentsDueToday: 15,
        overdueBorrowers: 8,
        penaltiesCollected: 125000,
        amountCollected: 2500000,
        amountDisbursed: 5000000,
        profit: 750000,
        portfolioAtRisk: 12.5,
        repaymentRate: 87.3,
        averageLoanSize: 350000,
        defaultRate: 2.1,
        recentPayments: [
          { id: "1", member_name: "John Doe", amount: 50000, date: "2024-01-15" },
          { id: "2", member_name: "Jane Smith", amount: 75000, date: "2024-01-14" },
          { id: "3", member_name: "Mike Johnson", amount: 60000, date: "2024-01-13" },
        ],
        recentLoans: [
          { id: "LID001", member_name: "Alice Brown", amount: 400000, date: "2024-01-15" },
          { id: "LID002", member_name: "Bob Wilson", amount: 300000, date: "2024-01-14" },
          { id: "LID003", member_name: "Carol Davis", amount: 500000, date: "2024-01-13" },
        ],
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'TZS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getKpiIcon = (type: string) => {
    switch (type) {
      case 'positive':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'negative':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'neutral':
        return <BarChart3 className="h-4 w-4 text-blue-600" />;
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />;
    }
  };

  const getKpiColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      case 'neutral':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <Layout userRole={userRole}>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Dashboard
            </h1>
            <p className="text-gray-600">
              Overview of microfinance operations and key performance indicators
            </p>
          </div>

          {/* Date Range Picker */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
                disabled={isLoading}
              />
            </CardContent>
          </Card>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Payments Due Today */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payments Due Today</CardTitle>
                <Clock className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.paymentsDueToday}</div>
                <p className="text-xs text-muted-foreground">
                  Active payments due
                </p>
              </CardContent>
            </Card>

            {/* Overdue Borrowers */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue Borrowers</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.overdueBorrowers}</div>
                <p className="text-xs text-muted-foreground">
                  Members with overdue payments
                </p>
              </CardContent>
            </Card>

            {/* Amount Collected */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Amount Collected</CardTitle>
                <DollarSign className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(dashboardData.amountCollected)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total collections in period
                </p>
              </CardContent>
            </Card>

            {/* Profit */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Profit</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(dashboardData.profit)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Interest & fees earned
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Secondary KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Portfolio at Risk */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Portfolio at Risk</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatPercentage(dashboardData.portfolioAtRisk)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Loans overdue &gt; 30 days
                </p>
              </CardContent>
            </Card>

            {/* Repayment Rate */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Repayment Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatPercentage(dashboardData.repaymentRate)}
                </div>
                <p className="text-xs text-muted-foreground">
                  On-time payments
                </p>
              </CardContent>
            </Card>

            {/* Average Loan Size */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Loan Size</CardTitle>
                <BarChart3 className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(dashboardData.averageLoanSize)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Mean loan amount
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Detailed Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Payments */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.recentPayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{payment.member_name}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(payment.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(payment.amount)}</p>
                        <p className="text-sm text-green-600">Paid</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Loans */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Loans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.recentLoans.map((loan) => (
                    <div key={loan.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{loan.member_name}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(loan.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(loan.amount)}</p>
                        <p className="text-sm text-blue-600">Disbursed</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Amount Disbursed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatCurrency(dashboardData.amountDisbursed)}
                </div>
                <p className="text-sm text-gray-500">
                  Total loans disbursed in period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Penalties Collected</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatCurrency(dashboardData.penaltiesCollected)}
                </div>
                <p className="text-sm text-gray-500">
                  Late payment penalties
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Default Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatPercentage(dashboardData.defaultRate)}
                </div>
                <p className="text-sm text-gray-500">
                  Loans in default
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
} 