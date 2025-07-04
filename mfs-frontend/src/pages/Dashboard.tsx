import Layout from "../components/common/Layout";
import DisbursementChart from "../components/lib/DisbursementChart";
import RevenueBreakdownPieChart from "../components/lib/RevenueBreakdownPieChart";
import WeeklyIncomeProjection from "../components/lib/WeeklyIncomeProjection";
import { Users, CheckCircle, TrendingUp, DollarSign } from "lucide-react";
import { getDashboardStats } from "../data/mockData";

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
            Welcome back, {userRole === "admin" ? "Sarah" : "Loan Officer"}!
          </h1>
          <p className="text-gray-600">
            Here's an overview of your microfinance operations for today.
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Active Members"
            value={stats.usersNotApproved}
            icon={Users}
            color="text-yellow-600"
            bgColor="bg-yellow-100"
          />
          <StatCard
            title="Total Groups"
            value={stats.fullyPaidLoans}
            icon={CheckCircle}
            color="text-green-600"
            bgColor="bg-green-100"
          />
          <StatCard
            title="Daily Total Income"
            value={stats.doublePayments}
            icon={TrendingUp}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            title="Weekly Total Income"
            value={stats.advancePayments}
            icon={DollarSign}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
        </div>

        {/* Charts Section - Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Breakdown Card */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Revenue Breakdown
            </h2>
            <div className="h-[400px] flex items-center justify-center">
              <RevenueBreakdownPieChart />
            </div>
          </div>

          {/* Weekly Projection Card */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Weekly Income Projection
            </h2>
            <div className="h-[400px]">
              <WeeklyIncomeProjection />
            </div>
          </div>
        </div>

        {/* Disbursement Chart (Full Width Below) */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Monthly Disbursement Overview
          </h2>
          <div className="h-[400px]">
            <DisbursementChart height={400} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
