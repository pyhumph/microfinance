import React, { useState, useEffect } from "react";
import { Card } from "../../components/ui/Card";
import { ClipboardList, Users, Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import DateRangePicker from "../../components/shared/DateRangePicker";
import { formatCurrency } from "../../lib/currency";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../../utils/cookieUtils";


interface LoanApplication {
  applicationId: string;
  memberName: string;
  memberPhone: string;
  requestedAmount: number;
  status: string;
  applicationDate: string;
  processedDate?: string;
  processedBy?: string;
}

interface LoanApplicationsData {
  totalApplications: number;
  totalRequested: number;
  averageRequested: number;
  applicationsByStatus: {
    pending: number;
    approved: number;
    rejected: number;
    processing: number;
  };
  applications: LoanApplication[];
}

const LoanApplications: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [applicationsData, setApplicationsData] = useState<LoanApplicationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApplicationsData();
  }, [dateRange]);

  const fetchApplicationsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const response = await fetch(`/api/reports/loan-applications?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setApplicationsData(data);
    } catch (error) {
      console.error("Error fetching loan applications data:", error);
      setError("Failed to load loan applications data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      case "processing":
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading loan applications data...</div>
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
          <h1 className="text-2xl font-bold text-gray-900">Loan Applications Report</h1>
          <p className="text-gray-600">Track loan applications and processing status</p>
        </div>
        <ClipboardList className="h-8 w-8 text-blue-600" />
      </div>

      <Card className="p-6">
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          className="mb-6"
        />
      </Card>

      {applicationsData && applicationsData.totalApplications > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <ClipboardList className="h-8 w-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Applications</p>
                    <p className="text-xl font-bold text-gray-900">
                      {applicationsData.totalApplications}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Approved</p>
                    <p className="text-xl font-bold text-gray-900">
                      {applicationsData.applicationsByStatus.approved}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center">
                  <XCircle className="h-8 w-8 text-red-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Rejected</p>
                    <p className="text-xl font-bold text-gray-900">
                      {applicationsData.applicationsByStatus.rejected}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Status Breakdown */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Applications by Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {applicationsData.applicationsByStatus.pending}
                  </div>
                  <div className="text-sm text-blue-700">Pending</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {applicationsData.applicationsByStatus.approved}
                  </div>
                  <div className="text-sm text-green-700">Approved</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {applicationsData.applicationsByStatus.rejected}
                  </div>
                  <div className="text-sm text-red-700">Rejected</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    {applicationsData.applicationsByStatus.processing}
                  </div>
                  <div className="text-sm text-yellow-700">Processing</div>
                </div>
              </div>
            </Card>

            {/* Applications Table */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Applications Details</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Application ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Member Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Application Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Processed Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {applicationsData.applications.map((application, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {application.applicationId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {application.memberName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {application.memberPhone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                            {getStatusIcon(application.status)}
                            <span className="ml-1">{application.status.charAt(0).toUpperCase() + application.status.slice(1)}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(application.applicationDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {application.processedDate ? new Date(application.processedDate).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        ) : (
          <Card className="p-6">
            <div className="text-center py-8">
              <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">No loan applications found for the selected date range.</p>
            </div>
          </Card>
        )}
      </div>
    );
  };

export default LoanApplications; 