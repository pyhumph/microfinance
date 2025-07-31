import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { Target, Calendar, DollarSign, Users, Clock } from "lucide-react";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import Layout from "../../components/common/Layout";

interface ExpectedCollectionData {
  selectedDate: string;
  totalExpected: number;
  totalCollected: number;
  remainingAmount: number;
  collectionRate: number;
  collections: Array<{
    loanId: string;
    memberName: string;
    memberPhone: string;
    expectedAmount: number;
    collectedAmount: number;
    remainingAmount: number;
    status: "pending" | "partial" | "completed" | "overdue";
    dueDate: string;
    weekNumber: number;
  }>;
  summary: {
    pendingCount: number;
    partialCount: number;
    completedCount: number;
    overdueCount: number;
  };
}

const ExpectedCollection: React.FC = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;
  
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [collectionData, setCollectionData] = useState<ExpectedCollectionData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchExpectedCollection();
  }, [selectedDate]);

  const fetchExpectedCollection = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/reports/expected-collection?date=${selectedDate}`);
      // const data = await response.json();
      
      // Mock data for now
      const mockData: ExpectedCollectionData = {
        selectedDate,
        totalExpected: 85000,
        totalCollected: 52000,
        remainingAmount: 33000,
        collectionRate: 61.2,
        collections: [
          {
            loanId: "L001",
            memberName: "John Doe",
            memberPhone: "08012345678",
            expectedAmount: 15000,
            collectedAmount: 15000,
            remainingAmount: 0,
            status: "completed",
            dueDate: selectedDate,
            weekNumber: 5,
          },
          {
            loanId: "L002",
            memberName: "Jane Smith",
            memberPhone: "08087654321",
            expectedAmount: 12000,
            collectedAmount: 8000,
            remainingAmount: 4000,
            status: "partial",
            dueDate: selectedDate,
            weekNumber: 3,
          },
          {
            loanId: "L003",
            memberName: "Mike Johnson",
            memberPhone: "08011223344",
            expectedAmount: 18000,
            collectedAmount: 0,
            remainingAmount: 18000,
            status: "pending",
            dueDate: selectedDate,
            weekNumber: 7,
          },
          {
            loanId: "L004",
            memberName: "Sarah Wilson",
            memberPhone: "08055667788",
            expectedAmount: 20000,
            collectedAmount: 0,
            remainingAmount: 20000,
            status: "overdue",
            dueDate: "2024-01-10",
            weekNumber: 4,
          },
        ],
        summary: {
          pendingCount: 1,
          partialCount: 1,
          completedCount: 1,
          overdueCount: 1,
        }
      };
      
      setCollectionData(mockData);
    } catch (error) {
      console.error("Error fetching expected collection data:", error);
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
        return "✓";
      case "partial":
        return "○";
      case "pending":
        return "⏳";
      case "overdue":
        return "⚠";
      default:
        return "?";
    }
  };

  return (
    <Layout userRole={userRole} user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Expected Collection</h1>
            <p className="text-gray-600">View expected collections for a specific date</p>
          </div>
          <Target className="h-8 w-8 text-blue-600" />
        </div>

        {/* Date Selection */}
        <Card className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              <label className="text-sm font-medium text-gray-700">Select Date:</label>
            </div>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-48"
            />
            <Button onClick={fetchExpectedCollection} disabled={loading}>
              {loading ? "Loading..." : "Refresh"}
            </Button>
          </div>
        </Card>

        {collectionData && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Expected</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{collectionData.totalExpected.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Collected</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{collectionData.totalCollected.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Remaining</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{collectionData.remainingAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Target className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Collection Rate</p>
                    <p className="text-xl font-bold text-gray-900">
                      {collectionData.collectionRate}%
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-orange-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Loans</p>
                    <p className="text-xl font-bold text-gray-900">
                      {collectionData.collections.length}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Status Summary */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Collection Status Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{collectionData.summary.completedCount}</div>
                  <div className="text-sm text-green-700">Completed</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{collectionData.summary.partialCount}</div>
                  <div className="text-sm text-yellow-700">Partial</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{collectionData.summary.pendingCount}</div>
                  <div className="text-sm text-blue-700">Pending</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{collectionData.summary.overdueCount}</div>
                  <div className="text-sm text-red-700">Overdue</div>
                </div>
              </div>
            </Card>

            {/* Collections Table */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Collection Details</h3>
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
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {collectionData.collections.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.loanId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.memberName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.memberPhone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          ₦{item.expectedAmount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                          ₦{item.collectedAmount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">
                          ₦{item.remainingAmount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            <span className="mr-1">{getStatusIcon(item.status)}</span>
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          Week {item.weekNumber}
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

export default ExpectedCollection; 