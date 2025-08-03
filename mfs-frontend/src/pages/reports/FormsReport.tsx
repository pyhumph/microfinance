import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { FileSpreadsheet, FileText, Users, DollarSign } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import { formatCurrency } from "../../lib/currency";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface FormsReportData {
  totalForms: number;
  totalRevenue: number;
  averageFormPrice: number;
  formsByType: Array<{
    type: string;
    count: number;
    revenue: number;
  }>;
  dailySubmissions: Array<{
    date: string;
    count: number;
    revenue: number;
  }>;
}

const FormsReport: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [formsData, setFormsData] = useState<FormsReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFormsData();
  }, [dateRange]);

  const fetchFormsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await fetch(`/api/reports/forms?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setFormsData(data);
    } catch (error) {
      console.error("Error fetching forms data:", error);
      setError("Failed to load forms data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading forms data...</div>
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
          <h1 className="text-2xl font-bold text-gray-900">Forms Report</h1>
          <p className="text-gray-600">Track form submissions and revenue</p>
        </div>
        <FileSpreadsheet className="h-8 w-8 text-blue-600" />
      </div>

      <Card className="p-6">
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          className="mb-6"
        />
      </Card>

      {formsData && formsData.totalForms > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Forms</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formsData.totalForms}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(formsData.totalRevenue)}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Average Form Price</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(formsData.averageFormPrice)}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Forms by Type */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Forms by Type</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenue
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {formsData.formsByType.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.count}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Daily Submissions */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Submissions</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenue
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {formsData.dailySubmissions.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(item.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.count}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No forms data available for the selected period.</p>
          </div>
        )}
    </div>
  );
};

export default FormsReport; 