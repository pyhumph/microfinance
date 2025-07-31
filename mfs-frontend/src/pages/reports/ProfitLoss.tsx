import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { PieChart, TrendingUp, TrendingDown, DollarSign, BarChart3 } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import Layout from "../../components/common/Layout";

interface ProfitLossData {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  incomeBreakdown: {
    loanRepayments: number;
    processingFees: number;
    interestIncome: number;
    otherIncome: number;
  };
  expenseBreakdown: {
    operationalExpenses: number;
    administrativeExpenses: number;
    loanLosses: number;
    otherExpenses: number;
  };
  monthlyTrend: Array<{
    month: string;
    income: number;
    expenses: number;
    profit: number;
  }>;
}

const ProfitLoss: React.FC = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;
  
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [profitLossData, setProfitLossData] = useState<ProfitLossData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfitLossData();
  }, [dateRange]);

  const fetchProfitLossData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/reports/profit-loss?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`);
      // const data = await response.json();
      
      // Mock data for now
      const mockData: ProfitLossData = {
        totalIncome: 125000,
        totalExpenses: 45000,
        netProfit: 80000,
        profitMargin: 64,
        incomeBreakdown: {
          loanRepayments: 85000,
          processingFees: 25000,
          interestIncome: 12000,
          otherIncome: 3000,
        },
        expenseBreakdown: {
          operationalExpenses: 20000,
          administrativeExpenses: 15000,
          loanLosses: 8000,
          otherExpenses: 2000,
        },
        monthlyTrend: [
          { month: "Jan", income: 120000, expenses: 42000, profit: 78000 },
          { month: "Feb", income: 135000, expenses: 48000, profit: 87000 },
          { month: "Mar", income: 125000, expenses: 45000, profit: 80000 },
        ]
      };
      
      setProfitLossData(mockData);
    } catch (error) {
      console.error("Error fetching profit/loss data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout userRole={userRole} user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading profit/loss data...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole={userRole} user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profit & Loss Report</h1>
            <p className="text-gray-600">Comprehensive financial performance overview</p>
          </div>
          <PieChart className="h-8 w-8 text-blue-600" />
        </div>

        <Card className="p-6">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            className="mb-6"
          />
        </Card>

        {profitLossData && (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Income</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{profitLossData.totalIncome.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingDown className="h-8 w-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{profitLossData.totalExpenses.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Net Profit</p>
                    <p className={`text-xl font-bold ${
                      profitLossData.netProfit >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ₦{profitLossData.netProfit.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <BarChart3 className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Profit Margin</p>
                    <p className="text-xl font-bold text-gray-900">
                      {profitLossData.profitMargin}%
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Income vs Expenses Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Income Breakdown */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Income Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Loan Repayments</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.incomeBreakdown.loanRepayments.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.incomeBreakdown.loanRepayments / profitLossData.totalIncome) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Processing Fees</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.incomeBreakdown.processingFees.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.incomeBreakdown.processingFees / profitLossData.totalIncome) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Interest Income</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.incomeBreakdown.interestIncome.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.incomeBreakdown.interestIncome / profitLossData.totalIncome) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Other Income</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.incomeBreakdown.otherIncome.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.incomeBreakdown.otherIncome / profitLossData.totalIncome) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </Card>

              {/* Expenses Breakdown */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Expenses Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Operational Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.expenseBreakdown.operationalExpenses.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.expenseBreakdown.operationalExpenses / profitLossData.totalExpenses) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Administrative Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.expenseBreakdown.administrativeExpenses.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.expenseBreakdown.administrativeExpenses / profitLossData.totalExpenses) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Loan Losses</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.expenseBreakdown.loanLosses.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.expenseBreakdown.loanLosses / profitLossData.totalExpenses) * 100}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Other Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      ₦{profitLossData.expenseBreakdown.otherExpenses.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gray-600 h-2 rounded-full" 
                      style={{ width: `${(profitLossData.expenseBreakdown.otherExpenses / profitLossData.totalExpenses) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Monthly Trend */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trend</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Month
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Income
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Expenses
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Profit
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Margin
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {profitLossData.monthlyTrend.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.month}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                          ₦{item.income.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                          ₦{item.expenses.toLocaleString()}
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                          item.profit >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ₦{item.profit.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {((item.profit / item.income) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
};

export default ProfitLoss; 