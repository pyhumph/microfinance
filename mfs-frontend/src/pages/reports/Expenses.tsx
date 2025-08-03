import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { Receipt, DollarSign, TrendingDown } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import { formatCurrency } from "../../lib/currency";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface ExpenseData {
  totalExpenses: number;
  operationalExpenses: number;
  administrativeExpenses: number;
  marketingExpenses: number;
  otherExpenses: number;
  dailyBreakdown: Array<{
    date: string;
    amount: number;
    category: string;
  }>;
}

const Expenses: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [expenseData, setExpenseData] = useState<ExpenseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchExpenseData();
  }, [dateRange]);

  const fetchExpenseData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await fetch(`/api/reports/expenses?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setExpenseData(data);
    } catch (error) {
      console.error("Error fetching expense data:", error);
      setError("Failed to load expense data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading expense data...</div>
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
          <h1 className="text-2xl font-bold text-gray-900">Expenses Report</h1>
          <p className="text-gray-600">Track your expenses and cost breakdown</p>
        </div>
        <Receipt className="h-8 w-8 text-red-600" />
      </div>

      <Card className="p-6">
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          className="mb-6"
        />
      </Card>

      {expenseData && expenseData.totalExpenses > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(expenseData.totalExpenses)}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Receipt className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Operational</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(expenseData.operationalExpenses)}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Receipt className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Administrative</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(expenseData.administrativeExpenses)}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingDown className="h-8 w-8 text-orange-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Marketing</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(expenseData.marketingExpenses)}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Receipt className="h-8 w-8 text-gray-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Other Expenses</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(expenseData.otherExpenses)}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Daily Breakdown */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Expense Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {expenseData.dailyBreakdown.length > 0 ? (
                      expenseData.dailyBreakdown.map((item, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(item.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              item.category === 'Operational' ? 'bg-blue-100 text-blue-800' :
                              item.category === 'Administrative' ? 'bg-purple-100 text-purple-800' :
                              item.category === 'Marketing' ? 'bg-orange-100 text-orange-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">
                            -{formatCurrency(item.amount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                          No daily breakdown available for the selected date range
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
              <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">No expense data found for the selected date range.</p>
            </div>
          </Card>
        )}
      </div>
    );
  };

export default Expenses; 