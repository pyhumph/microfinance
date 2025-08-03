import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { AlertTriangle, DollarSign, Users, Clock } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import { formatCurrency } from "../../lib/currency";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface OverduePaymentsData {
  totalOverdue: number;
  totalOverdueAmount: number;
  averageOverdueDays: number;
  overdueMembers: Array<{
    memberName: string;
    memberPhone: string;
    totalOverdue: number;
    overdueCount: number;
    averageOverdueDays: number;
    loans: Array<{
      loanId: string;
      overdueAmount: number;
      overdueDays: number;
      lastPaymentDate: string;
    }>;
  }>;
}

const OverduePayments: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [overdueData, setOverdueData] = useState<OverduePaymentsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOverdueData();
  }, [dateRange]);

  const fetchOverdueData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await fetch(`/api/reports/overdue-payments?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setOverdueData(data);
    } catch (error) {
      console.error("Error fetching overdue payments data:", error);
      setError("Failed to load overdue payments data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading overdue payments data...</div>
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
          <h1 className="text-2xl font-bold text-gray-900">Overdue Payments Report</h1>
          <p className="text-gray-600">Track overdue payments and member compliance</p>
        </div>
        <AlertTriangle className="h-8 w-8 text-red-600" />
      </div>

      <Card className="p-6">
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          className="mb-6"
        />
      </Card>

      {overdueData && overdueData.overdueMembers.length > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Overdue Amount</p>
                    <p className="text-xl font-bold text-gray-900">
                      Tsh {overdueData.totalOverdueAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-orange-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Overdue Count</p>
                    <p className="text-xl font-bold text-gray-900">
                      {overdueData.totalOverdue}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Overdue Members */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Overdue by Member</h3>
              <div className="space-y-4">
                {overdueData.overdueMembers.map((member, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-medium text-gray-900">{member.memberName}</h4>
                        <p className="text-sm text-gray-600">{member.memberPhone}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-red-600">
                          Tsh {member.totalOverdue.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">{member.overdueCount} overdue payments</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setSelectedMember(selectedMember === member.memberName ? null : member.memberName)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      {selectedMember === member.memberName ? 'Hide Details' : 'Show Details'}
                    </button>

                    {selectedMember === member.memberName && (
                      <div className="mt-4 border-t border-gray-200 pt-4">
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Loan ID
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Expected
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Collected
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Overdue
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Due Date
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Days Overdue
                                </th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Week
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {member.schedules.map((schedule, scheduleIndex) => (
                                <tr key={scheduleIndex}>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {schedule.loanId}
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                    Tsh {schedule.expectedAmount.toLocaleString()}
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                    Tsh {schedule.collectedAmount.toLocaleString()}
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-red-600">
                                    Tsh {schedule.overdueAmount.toLocaleString()}
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                    {new Date(schedule.dueDate).toLocaleDateString()}
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDaysOverdueColor(schedule.daysOverdue)}`}>
                                      {schedule.daysOverdue} days
                                    </span>
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                    Week {schedule.weekNumber}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </>
        ) : (
          <Card className="p-6">
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">No overdue payments found.</p>
            </div>
          </Card>
        )}
      </div>
    );
  };

export default OverduePayments; 