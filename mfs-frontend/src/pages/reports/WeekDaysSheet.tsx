import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { CalendarDays, DollarSign, Users, Clock, CheckCircle, AlertCircle } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import Layout from "../../components/common/Layout";

interface WeekDaySchedule {
  day: string;
  totalExpected: number;
  totalCollected: number;
  remainingAmount: number;
  loanCount: number;
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  schedules: Array<{
    loanId: string;
    memberName: string;
    memberPhone: string;
    expectedAmount: number;
    collectedAmount: number;
    remainingAmount: number;
    status: "pending" | "partial" | "completed" | "overdue";
    weekNumber: number;
    dueTime?: string;
  }>;
}

interface WeekDaysSheetData {
  weekStartDate: string;
  weekEndDate: string;
  totalWeekExpected: number;
  totalWeekCollected: number;
  totalWeekRemaining: number;
  weekCollectionRate: number;
  dailySchedules: WeekDaySchedule[];
}

const WeekDaysSheet: React.FC = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;
  
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [weekData, setWeekData] = useState<WeekDaysSheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  useEffect(() => {
    fetchWeekDaysData();
  }, [dateRange]);

  const fetchWeekDaysData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/reports/week-days-sheet?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`);
      // const data = await response.json();
      
      // Mock data for now
      const mockData: WeekDaysSheetData = {
        weekStartDate: dateRange.startDate,
        weekEndDate: dateRange.endDate,
        totalWeekExpected: 250000,
        totalWeekCollected: 180000,
        totalWeekRemaining: 70000,
        weekCollectionRate: 72,
        dailySchedules: [
          {
            day: "Monday",
            totalExpected: 45000,
            totalCollected: 35000,
            remainingAmount: 10000,
            loanCount: 5,
            completedCount: 2,
            pendingCount: 2,
            overdueCount: 1,
            schedules: [
              {
                loanId: "L001",
                memberName: "John Doe",
                memberPhone: "08012345678",
                expectedAmount: 15000,
                collectedAmount: 15000,
                remainingAmount: 0,
                status: "completed",
                weekNumber: 5,
                dueTime: "09:00 AM",
              },
              {
                loanId: "L002",
                memberName: "Jane Smith",
                memberPhone: "08087654321",
                expectedAmount: 12000,
                collectedAmount: 8000,
                remainingAmount: 4000,
                status: "partial",
                weekNumber: 3,
                dueTime: "10:00 AM",
              },
            ],
          },
          {
            day: "Tuesday",
            totalExpected: 38000,
            totalCollected: 28000,
            remainingAmount: 10000,
            loanCount: 4,
            completedCount: 1,
            pendingCount: 2,
            overdueCount: 1,
            schedules: [
              {
                loanId: "L003",
                memberName: "Mike Johnson",
                memberPhone: "08011223344",
                expectedAmount: 18000,
                collectedAmount: 0,
                remainingAmount: 18000,
                status: "pending",
                weekNumber: 7,
                dueTime: "11:00 AM",
              },
            ],
          },
          {
            day: "Wednesday",
            totalExpected: 42000,
            totalCollected: 32000,
            remainingAmount: 10000,
            loanCount: 4,
            completedCount: 2,
            pendingCount: 1,
            overdueCount: 1,
            schedules: [],
          },
          {
            day: "Thursday",
            totalExpected: 35000,
            totalCollected: 25000,
            remainingAmount: 10000,
            loanCount: 3,
            completedCount: 1,
            pendingCount: 1,
            overdueCount: 1,
            schedules: [],
          },
          {
            day: "Friday",
            totalExpected: 40000,
            totalCollected: 30000,
            remainingAmount: 10000,
            loanCount: 4,
            completedCount: 2,
            pendingCount: 1,
            overdueCount: 1,
            schedules: [],
          },
          {
            day: "Saturday",
            totalExpected: 25000,
            totalCollected: 15000,
            remainingAmount: 10000,
            loanCount: 2,
            completedCount: 1,
            pendingCount: 0,
            overdueCount: 1,
            schedules: [],
          },
          {
            day: "Sunday",
            totalExpected: 15000,
            totalCollected: 5000,
            remainingAmount: 10000,
            loanCount: 1,
            completedCount: 0,
            pendingCount: 0,
            overdueCount: 1,
            schedules: [],
          },
        ],
      };
      
      setWeekData(mockData);
    } catch (error) {
      console.error("Error fetching week days data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "partial":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-blue-100 text-blue-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "partial":
        return <Clock className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "overdue":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Layout userRole={userRole} user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading week days data...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole={userRole} user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Week Days Sheet</h1>
            <p className="text-gray-600">Repayment schedules organized by days of the week</p>
          </div>
          <CalendarDays className="h-8 w-8 text-blue-600" />
        </div>

        <Card className="p-6">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            className="mb-6"
          />
        </Card>

        {weekData && (
          <>
            {/* Week Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Week Expected</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{weekData.totalWeekExpected.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Week Collected</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{weekData.totalWeekCollected.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Week Remaining</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{weekData.totalWeekRemaining.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <CalendarDays className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Collection Rate</p>
                    <p className="text-xl font-bold text-gray-900">
                      {weekData.weekCollectionRate}%
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Daily Schedule Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
              {weekData.dailySchedules.map((daySchedule, index) => (
                <Card 
                  key={index} 
                  className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                    selectedDay === daySchedule.day ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedDay(selectedDay === daySchedule.day ? null : daySchedule.day)}
                >
                  <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{daySchedule.day}</h3>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Expected:</span>
                        <span className="font-medium">₦{daySchedule.totalExpected.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Collected:</span>
                        <span className="font-medium text-green-600">₦{daySchedule.totalCollected.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Remaining:</span>
                        <span className="font-medium text-red-600">₦{daySchedule.remainingAmount.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Loans: {daySchedule.loanCount}</span>
                        <span>Rate: {daySchedule.loanCount > 0 ? Math.round((daySchedule.completedCount / daySchedule.loanCount) * 100) : 0}%</span>
                      </div>
                    </div>

                    <div className="mt-2 flex justify-center space-x-1">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {daySchedule.completedCount}
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {daySchedule.pendingCount}
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {daySchedule.overdueCount}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Selected Day Details */}
            {selectedDay && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedDay} - Collection Details
                  </h3>
                  <button
                    onClick={() => setSelectedDay(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                
                {(() => {
                  const dayData = weekData.dailySchedules.find(d => d.day === selectedDay);
                  if (!dayData || dayData.schedules.length === 0) {
                    return (
                      <div className="text-center py-8 text-gray-500">
                        No detailed schedules available for {selectedDay}
                      </div>
                    );
                  }

                  return (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Loan ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Member
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Phone
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Expected
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Collected
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Remaining
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Week
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Time
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {dayData.schedules.map((schedule, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {schedule.loanId}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {schedule.memberName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {schedule.memberPhone}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                ₦{schedule.expectedAmount.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                                ₦{schedule.collectedAmount.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">
                                ₦{schedule.remainingAmount.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(schedule.status)}`}>
                                  {getStatusIcon(schedule.status)}
                                  <span className="ml-1">{schedule.status.charAt(0).toUpperCase() + schedule.status.slice(1)}</span>
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                Week {schedule.weekNumber}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {schedule.dueTime || "N/A"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </Card>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default WeekDaysSheet; 