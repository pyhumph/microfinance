import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { TrendingUp, DollarSign, Calendar } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import Layout from "../../components/common/Layout";

interface IncomeData {
  totalIncome: number;
  loanRepayments: number;
  processingFees: number;
  interestIncome: number;
  otherIncome: number;
  dailyBreakdown: Array<{
    date: string;
    amount: number;
    type: string;
  }>;
}

const Income: React.FC = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;
  
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [incomeData, setIncomeData] = useState<IncomeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIncomeData();
  }, [dateRange]);

  const fetchIncomeData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/reports/income?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`);
      // const data = await response.json();
      
      // Mock data for now
      const mockData: IncomeData = {
        totalIncome: 125000,
        loanRepayments: 85000,
        processingFees: 25000,
        interestIncome: 12000,
        otherIncome: 3000,
        dailyBreakdown: [
          { date: "2024-01-15", amount: 5000, type: "Loan Repayment" },
          { date: "2024-01-16", amount: 3000, type: "Processing Fee" },
          { date: "2024-01-17", amount: 2000, type: "Interest" },
        ]
      };
      
      setIncomeData(mockData);
    } catch (error) {
      console.error("Error fetching income data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout userRole={userRole} user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading income data...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole={userRole} user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Income Report</h1>
            <p className="text-gray-600">Track your income sources and trends</p>
          </div>
          <TrendingUp className="h-8 w-8 text-green-600" />
        </div>

        <Card className="p-6">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            className="mb-6"
          />
        </Card>

        {incomeData && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Income</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{incomeData.totalIncome.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Loan Repayments</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{incomeData.loanRepayments.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Calendar className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Processing Fees</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{incomeData.processingFees.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-orange-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Interest Income</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{incomeData.interestIncome.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-gray-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Other Income</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{incomeData.otherIncome.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Daily Breakdown */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Income Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {incomeData.dailyBreakdown.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(item.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          ₦{item.amount.toLocaleString()}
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

export default Income; 