import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { CalendarDays, DollarSign, Users, Clock } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import { formatCurrency } from "../../lib/currency";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface WeekDaysSheetData {
  totalWeekExpected: number;
  totalWeekCollected: number;
  totalWeekRemaining: number;
  dailySchedules: Array<{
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
      status: string;
      weekNumber: number;
      dueTime?: string;
    }>;
  }>;
}

const WeekDaysSheet: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [weekDaysData, setWeekDaysData] = useState<WeekDaysSheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeekDaysData();
  }, [dateRange]);

  const fetchWeekDaysData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await fetch(`/api/reports/week-days-sheet?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setWeekDaysData(data);
    } catch (error) {
      console.error("Error fetching week days sheet data:", error);
      setError("Failed to load week days sheet data. Please try again.");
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
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading week days sheet data...</div>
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
          <h1 className="text-2xl font-bold text-gray-900">Week Days Sheet</h1>
          <p className="text-gray-600">View collections organized by days of the week</p>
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

      {weekDaysData && weekDaysData.dailySchedules.length > 0 ? (
          <>
            {/* Week Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Week Expected</p>
                    <p className="text-xl font-bold text-gray-900">
                      Tsh {weekDaysData.totalWeekExpected.toLocaleString()}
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
                      Tsh {weekDaysData.totalWeekCollected.toLocaleString()}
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
                      Tsh {weekDaysData.totalWeekRemaining.toLocaleString()}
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
                      {weekDaysData.totalWeekExpected > 0 ? Math.round((weekDaysData.totalWeekCollected / weekDaysData.totalWeekExpected) * 100) : 0}%
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Daily Schedule Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
              {weekDaysData.dailySchedules.map((daySchedule, index) => (
                <Card 
                  key={index} 
                  className="p-4 cursor-pointer transition-all hover:shadow-lg"
                >
                  <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{daySchedule.day}</h3>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Expected:</span>
                        <span className="font-medium">Tsh {daySchedule.totalExpected.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Collected:</span>
                        <span className="font-medium text-green-600">Tsh {daySchedule.totalCollected.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Remaining:</span>
                        <span className="font-medium text-red-600">Tsh {daySchedule.remainingAmount.toLocaleString()}</span>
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
            {/* This section is removed as per the edit hint */}
          </>
        ) : (
          <Card className="p-6">
            <div className="text-center py-8">
              <CalendarDays className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">No week days sheet data found for the selected date range.</p>
            </div>
          </Card>
        )}
      </div>
    );
  };

export default WeekDaysSheet; 