import Layout from "../components/common/Layout";
import {
  Users,
  CheckCircle,
  TrendingUp,
  DollarSign,
  FileText,
  Activity,
} from "lucide-react";
import { getDashboardStats, mockPayments } from "../data/mockData";

const Dashboard = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const stats = getDashboardStats();

  const StatCard = ({ title, value, icon: Icon, color, bgColor }: any) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`p-3 rounded-md ${bgColor}`}>
              <Icon className={`h-6 w-6 ${color}`} />
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                {title}
              </dt>
              <dd className="text-lg font-medium text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout userRole={userRole}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back,{" "}
            {userRole === "admin" ? "Administrator" : "Loan Officer"}!
          </h1>
          <p className="text-gray-600">
            Here's an overview of your microfinance operations for today.
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Users Not Approved"
            value={stats.usersNotApproved}
            icon={Users}
            color="text-yellow-600"
            bgColor="bg-yellow-100"
          />
          <StatCard
            title="Fully Paid Loans"
            value={stats.fullyPaidLoans}
            icon={CheckCircle}
            color="text-green-600"
            bgColor="bg-green-100"
          />
          <StatCard
            title="Double Payments"
            value={stats.doublePayments}
            icon={TrendingUp}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            title="Advance Payments"
            value={stats.advancePayments}
            icon={DollarSign}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Total Amount Card */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Total Amount with Penalties
              </h3>
              <DollarSign className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-green-600 mb-2">
              ${stats.totalAmountWithPenalties.toLocaleString()}
            </div>
            <p className="text-sm text-gray-500">
              As of {new Date().toLocaleDateString()}
            </p>
            <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
              Export PDF Report
            </button>
          </div>

          {/* Recent Activities */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Recent Activities
              </h3>
              <Activity className="h-5 w-5 text-gray-500" />
            </div>
            <div className="space-y-3">
              {mockPayments.slice(0, 3).map((payment, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 text-sm"
                >
                  <div className="flex-shrink-0 w-2 h-2 bg-green-400 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-gray-900">
                      {payment.memberName} made a ${payment.amount} payment
                    </p>
                    <p className="text-gray-500">{payment.collectionDate}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium">
              View all activities →
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all">
              <Users className="h-6 w-6 text-blue-500 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Register New Member</p>
                <p className="text-sm text-gray-500">
                  Add a new member to the system
                </p>
              </div>
            </button>
            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all">
              <FileText className="h-6 w-6 text-green-500 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Process Loan Form</p>
                <p className="text-sm text-gray-500">
                  Review and approve loan applications
                </p>
              </div>
            </button>
            <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all">
              <DollarSign className="h-6 w-6 text-purple-500 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Collect Payment</p>
                <p className="text-sm text-gray-500">Record a loan payment</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
