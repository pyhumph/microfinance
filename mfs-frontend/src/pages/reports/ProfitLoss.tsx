import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { PieChart, DollarSign, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import { formatCurrency } from "../../lib/currency";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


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
    marketingExpenses: number;
    otherExpenses: number;
  };
  monthlyData: Array<{
    month: string;
    income: number;
    expenses: number;
    profit: number;
  }>;
}

const ProfitLoss: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [profitLossData, setProfitLossData] = useState<ProfitLossData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfitLossData();
  }, [dateRange]);

  const fetchProfitLossData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await fetch(`/api/reports/profit-loss?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setProfitLossData(data);
    } catch (error) {
      console.error("Error fetching profit/loss data:", error);
      setError("Failed to load profit/loss data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading profit/loss data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profit & Loss Report</h1>
          <p className="text-gray-600">Analyze your financial performance and profitability</p>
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

      {profitLossData && (profitLossData.totalIncome > 0 || profitLossData.totalExpenses > 0) ? (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Income</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(profitLossData.totalIncome)}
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
                      {formatCurrency(profitLossData.totalExpenses)}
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
                      {formatCurrency(profitLossData.netProfit)}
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
                      {formatCurrency(profitLossData.incomeBreakdown.loanRepayments)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalIncome > 0 ? (profitLossData.incomeBreakdown.loanRepayments / profitLossData.totalIncome) * 100 : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Processing Fees</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(profitLossData.incomeBreakdown.processingFees)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalIncome > 0 ? (profitLossData.incomeBreakdown.processingFees / profitLossData.totalIncome) * 100 : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Interest Income</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(profitLossData.incomeBreakdown.interestIncome)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalIncome > 0 ? (profitLossData.incomeBreakdown.interestIncome / profitLossData.totalIncome) * 100 : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Other Income</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(profitLossData.incomeBreakdown.otherIncome)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalIncome > 0 ? (profitLossData.incomeBreakdown.otherIncome / profitLossData.totalIncome) * 100 : 0}%` }}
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
                      {formatCurrency(profitLossData.expenseBreakdown.operationalExpenses)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalExpenses > 0 ? (profitLossData.expenseBreakdown.operationalExpenses / profitLossData.totalExpenses) * 100 : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Administrative Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(profitLossData.expenseBreakdown.administrativeExpenses)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalExpenses > 0 ? (profitLossData.expenseBreakdown.administrativeExpenses / profitLossData.totalExpenses) * 100 : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Marketing Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(profitLossData.expenseBreakdown.marketingExpenses)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalExpenses > 0 ? (profitLossData.expenseBreakdown.marketingExpenses / profitLossData.totalExpenses) * 100 : 0}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Other Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(profitLossData.expenseBreakdown.otherExpenses)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gray-600 h-2 rounded-full" 
                      style={{ width: `${profitLossData.totalExpenses > 0 ? (profitLossData.expenseBreakdown.otherExpenses / profitLossData.totalExpenses) * 100 : 0}%` }}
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
                    {profitLossData.monthlyData.length > 0 ? (
                      profitLossData.monthlyData.map((item, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.month}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                            {formatCurrency(item.income)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                            {formatCurrency(item.expenses)}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                            item.profit >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatCurrency(item.profit)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.income > 0 ? ((item.profit / item.income) * 100).toFixed(1) : '0.0'}%
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                          No monthly trend data available for the selected date range
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        ) : (
          <Card className="p-6">
            <div className="text-center py-8">
              <PieChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">No profit & loss data found for the selected date range.</p>
            </div>
          </Card>
        )}
      </div>
    );
  };

export default ProfitLoss; 