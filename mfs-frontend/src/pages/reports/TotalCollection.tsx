import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { DollarSign, TrendingUp, Users, Calendar, BarChart3 } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import Layout from "../../components/common/Layout";

interface TotalCollectionData {
  totalCollections: number;
  totalLoans: number;
  averageCollection: number;
  collectionRate: number;
  collectionsByType: {
    loanRepayments: number;
    processingFees: number;
    interestPayments: number;
    penalties: number;
  };
  dailyCollections: Array<{
    date: string;
    amount: number;
    loanCount: number;
    type: string;
  }>;
  topCollectors: Array<{
    name: string;
    totalCollected: number;
    loanCount: number;
    collectionRate: number;
  }>;
  collectionsByGroup: Array<{
    groupName: string;
    totalCollected: number;
    memberCount: number;
    averageCollection: number;
  }>;
}

const TotalCollection: React.FC = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;
  
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [collectionData, setCollectionData] = useState<TotalCollectionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTotalCollectionData();
  }, [dateRange]);

  const fetchTotalCollectionData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/reports/total-collection?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`);
      // const data = await response.json();
      
      // Mock data for now
      const mockData: TotalCollectionData = {
        totalCollections: 450000,
        totalLoans: 25,
        averageCollection: 18000,
        collectionRate: 78.5,
        collectionsByType: {
          loanRepayments: 320000,
          processingFees: 80000,
          interestPayments: 40000,
          penalties: 10000,
        },
        dailyCollections: [
          { date: "2024-01-15", amount: 25000, loanCount: 3, type: "Loan Repayment" },
          { date: "2024-01-16", amount: 18000, loanCount: 2, type: "Processing Fee" },
          { date: "2024-01-17", amount: 22000, loanCount: 4, type: "Interest Payment" },
          { date: "2024-01-18", amount: 15000, loanCount: 2, type: "Loan Repayment" },
          { date: "2024-01-19", amount: 12000, loanCount: 1, type: "Penalty" },
        ],
        topCollectors: [
          { name: "John Doe", totalCollected: 85000, loanCount: 8, collectionRate: 92 },
          { name: "Jane Smith", totalCollected: 72000, loanCount: 6, collectionRate: 88 },
          { name: "Mike Johnson", totalCollected: 68000, loanCount: 7, collectionRate: 85 },
        ],
        collectionsByGroup: [
          { groupName: "Group A", totalCollected: 120000, memberCount: 8, averageCollection: 15000 },
          { groupName: "Group B", totalCollected: 95000, memberCount: 6, averageCollection: 15833 },
          { groupName: "Group C", totalCollected: 85000, memberCount: 7, averageCollection: 12143 },
        ],
      };
      
      setCollectionData(mockData);
    } catch (error) {
      console.error("Error fetching total collection data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout userRole={userRole} user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading total collection data...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userRole={userRole} user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Total Collection Report</h1>
            <p className="text-gray-600">Comprehensive overview of all collections</p>
          </div>
          <DollarSign className="h-8 w-8 text-green-600" />
        </div>

        <Card className="p-6">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            className="mb-6"
          />
        </Card>

        {collectionData && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Collections</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{collectionData.totalCollections.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Loans</p>
                    <p className="text-xl font-bold text-gray-900">
                      {collectionData.totalLoans}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Average Collection</p>
                    <p className="text-xl font-bold text-gray-900">
                      ₦{collectionData.averageCollection.toLocaleString()}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <BarChart3 className="h-8 w-8 text-orange-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Collection Rate</p>
                    <p className="text-xl font-bold text-gray-900">
                      {collectionData.collectionRate}%
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Collections by Type */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Collections by Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    ₦{collectionData.collectionsByType.loanRepayments.toLocaleString()}
                  </div>
                  <div className="text-sm text-blue-700">Loan Repayments</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    ₦{collectionData.collectionsByType.processingFees.toLocaleString()}
                  </div>
                  <div className="text-sm text-green-700">Processing Fees</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    ₦{collectionData.collectionsByType.interestPayments.toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-700">Interest Payments</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    ₦{collectionData.collectionsByType.penalties.toLocaleString()}
                  </div>
                  <div className="text-sm text-orange-700">Penalties</div>
                </div>
              </div>
            </Card>

            {/* Daily Collections */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Collections</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Loan Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {collectionData.dailyCollections.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(item.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                          ₦{item.amount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.loanCount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            item.type === 'Loan Repayment' ? 'bg-blue-100 text-blue-800' :
                            item.type === 'Processing Fee' ? 'bg-green-100 text-green-800' :
                            item.type === 'Interest Payment' ? 'bg-purple-100 text-purple-800' :
                            'bg-orange-100 text-orange-800'
                          }`}>
                            {item.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Top Collectors */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Collectors</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Collector
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Collected
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Loan Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Collection Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {collectionData.topCollectors.map((collector, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {collector.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                          ₦{collector.totalCollected.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {collector.loanCount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            collector.collectionRate >= 90 ? 'bg-green-100 text-green-800' :
                            collector.collectionRate >= 80 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {collector.collectionRate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Collections by Group */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Collections by Group</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Group
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Collected
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Member Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Average Collection
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {collectionData.collectionsByGroup.map((group, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {group.groupName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                          ₦{group.totalCollected.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {group.memberCount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ₦{group.averageCollection.toLocaleString()}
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

export default TotalCollection; 