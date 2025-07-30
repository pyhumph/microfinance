import Layout from "../components/common/Layout";
import DisbursementChart from "../components/lib/DisbursementChart";
import RevenueBreakdownPieChart from "../components/lib/RevenueBreakdownPieChart";
import WeeklyIncomeProjection from "../components/lib/WeeklyIncomeProjection";
import DailyIncomeChart from "../components/lib/DailyIncomeChart";
import { Users, CheckCircle, TrendingUp, DollarSign } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import "react-datepicker/dist/react-datepicker.css";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../components/ui/Popover";
import { CalendarIcon } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import CustomDatePicker from "../components/CustomDatePicker";
import { useState, useEffect } from "react";
import type { User } from "../components/types";
import { getMembers } from "../components/api/memberApi";
import { getGroups } from "../components/api/groupApi";
import { fetchLoans, getRepaymentSchedule } from "../components/api/loanApi";
import { fetchLoanStatements } from "../components/api/lStatementApi";
import { getForms } from "../components/api/formApi";

const Dashboard = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const user: User | null = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;

  const [regDateFilter, setRegDateFilter] = useState<Date | null>(null);
  const [showAllRegistrations, setShowAllRegistrations] = useState(false);
  const [paymentDateFilter, setPaymentDateFilter] = useState<Date | null>(null);
  const [showAllPayments, setShowAllPayments] = useState(false);

  // Real data state
  const [members, setMembers] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formFee, setFormFee] = useState(0);
  const [processingFee, setProcessingFee] = useState(0);
  const [interestFee, setInterestFee] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const [membersRes, groupsRes, loansRes, formsRes] = await Promise.all([
          getMembers(),
          getGroups(),
          fetchLoans(),
          getForms(),
        ]);
        setMembers(membersRes);
        setGroups(groupsRes);
        // Fetch all repayments for all loans
        let allPayments: any[] = [];
        let totalProcessingFee = 0;
        let totalInterestFee = 0;
        for (const loan of loansRes) {
          const schedule = await getRepaymentSchedule(loan.loan_id);
          // Flatten all paid weeks as payment records
          const paidWeeks = schedule
            .filter((w: any) => w.status === "paid")
            .map((w: any) => ({
              member: loan.member_name,
              amount: w.amount_paid,
              type: w.payment_type || "normal",
              time: w.paid_date,
            }));
          allPayments = allPayments.concat(paidWeeks);
          // Processing fee and interest fee from each loan
          totalProcessingFee += Number(loan.processing_fee || 0);
          // Interest fee = (principal * interest_rate / 100)
          totalInterestFee += Number(loan.principal_amount) * Number(loan.interest_rate) / 100;
        }
        setPayments(allPayments);
        setProcessingFee(totalProcessingFee);
        setInterestFee(totalInterestFee);
        // Form fee income: sum of all form_price
        const totalFormFee = formsRes.reduce((sum: number, f: any) => sum + Number(f.form_price || 0), 0);
        setFormFee(totalFormFee);
      } catch (err) {
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Stats
  const activeMembers = members.filter((m) => m.status === "active").length;
  const totalGroups = groups.length;
  // Daily/Weekly income
  const today = new Date().toDateString();
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const dailyIncome = payments
    .filter((p) => new Date(p.time).toDateString() === today)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const weeklyIncome = payments
    .filter((p) => new Date(p.time) >= weekStart)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  // New Registered Members (sort by registrationDate/createdAt desc)
  const sortedMembers = [...members].sort((a, b) =>
    new Date(b.createdAt || b.registrationDate).getTime() - new Date(a.createdAt || a.registrationDate).getTime()
  );

  // Payments Collected (already in payments)

  // Loading/Error UI
  if (loading) {
    return (
      <Layout userRole={userRole} user={user}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg text-gray-600">Loading dashboard...</div>
        </div>
      </Layout>
    );
  }
  if (error) {
    return (
      <Layout userRole={userRole} user={user}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </Layout>
    );
  }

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

  const DatePickerButton = ({
    selected,
    onChange,
  }: {
    selected: Date | null;
    onChange: (date: Date | null) => void;
  }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <div className="relative">
        <Button
          variant="outline"
          className="h-9 text-sm"
          onClick={() => setIsOpen(!isOpen)}
        >
          {selected ? format(selected, "PPP") : "Select date"}
          <CalendarIcon className="ml-2 h-4 w-4" />
        </Button>

        {isOpen && (
          <div className="absolute z-50 mt-1 bg-white border rounded-md shadow-lg">
            <CustomDatePicker
              selectedDate={selected}
              onDateChange={(date) => {
                onChange(date);
                setIsOpen(false);
              }}
              inline
            />
          </div>
        )}
      </div>
    );
  };

  // Helper: Get daily income for a week
  function getDailyIncomeData(payments: any[], weekStart: Date) {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weekData = Array(7).fill(0).map((_, i) => ({ day: days[i], income: 0 }));
    payments.forEach((p) => {
      const d = new Date(p.time);
      if (d >= weekStart && d < endOfWeek(weekStart)) {
        const dayIdx = d.getDay();
        weekData[dayIdx].income += Number(p.amount) || 0;
      }
    });
    return weekData;
  }

  // Helper: Get disbursement data by month/week
  function getDisbursementData(loans: any[]) {
    // { month: 'Jan', week1: 0, week2: 0, ... }
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const result: any[] = months.map((m, idx) => ({ month: m, week1: 0, week2: 0, week3: 0, week4: 0 }));
    loans.forEach((loan) => {
      // Check if loan exists and has the required properties
      if (!loan || !loan.loan_issued_date) return;
      const d = new Date(loan.loan_issued_date);
      const monthIdx = d.getMonth();
      const weekOfMonth = Math.floor((d.getDate() - 1) / 7) + 1;
      const weekKey = `week${weekOfMonth}`;
      if (result[monthIdx] && result[monthIdx][weekKey] !== undefined) {
        result[monthIdx][weekKey] += Number(loan.principal_amount) || 0;
      }
    });
    return result;
  }

  // Helper: Get weekly income projection
  function getWeeklyIncomeProjection(payments: any[], weekStart: Date) {
    // For the current month, sum actuals per week, project next weeks as 0
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const firstDay = startOfMonth(now);
    const lastDay = endOfMonth(now);
    const weeks: { week: string; projected: number; actual: number | null }[] = [];
    let weekIdx = 1;
    let weekStartDate = startOfWeek(firstDay, { weekStartsOn: 0 });
    while (weekStartDate <= lastDay) {
      const weekEndDate = endOfWeek(weekStartDate, { weekStartsOn: 0 });
      const weekPayments = payments.filter((p) => {
        const d = new Date(p.time);
        return d >= weekStartDate && d <= weekEndDate && d.getMonth() === month;
      });
      const actual = weekPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      weeks.push({ week: `Week ${weekIdx}`, projected: actual, actual });
      weekIdx++;
      weekStartDate = new Date(weekStartDate);
      weekStartDate.setDate(weekStartDate.getDate() + 7);
    }
    return weeks;
  }

  // Calculate real chart data
  const weekStartForCharts = startOfWeek(new Date(), { weekStartsOn: 0 });
  const dailyIncomeData = getDailyIncomeData(payments, weekStartForCharts);
  const disbursementData = getDisbursementData(payments.map(p => p.loan).filter(loan => loan != null) || []); // Filter out null/undefined loans
  const weeklyIncomeProjection = getWeeklyIncomeProjection(payments, weekStartForCharts);

  return (
    <Layout userRole={userRole} user={user}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.fullName ? user.fullName : (userRole === "admin" ? "Sarah" : "Loan Officer")}!
          </h1>
          <p className="text-gray-600">
            Here's an overview of your microfinance operations for today.
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Active Members"
            value={activeMembers}
            icon={Users}
            color="text-yellow-600"
            bgColor="bg-yellow-100"
          />
          <StatCard
            title="Total Groups"
            value={totalGroups}
            icon={CheckCircle}
            color="text-green-600"
            bgColor="bg-green-100"
          />
          <StatCard
            title="Daily Total Income"
            value={dailyIncome}
            icon={TrendingUp}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            title="Weekly Total Income"
            value={weeklyIncome}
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
              <RevenueBreakdownPieChart formFee={formFee} processingFee={processingFee} interestFee={interestFee} />
            </div>
          </div>

          {/* Weekly Projection Card */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Weekly Income Projection
            </h2>
            <div className="h-[400px]">
              <WeeklyIncomeProjection data={weeklyIncomeProjection} />
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Daily Income Overview
          </h2>
          <div className="h-[400px]">
            <DailyIncomeChart data={dailyIncomeData} weekLabel={`Week of ${format(weekStartForCharts, "MMM d")}`} />
          </div>
        </div>

        {/* Disbursement Chart (Full Width Below) */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Monthly Disbursement Overview
          </h2>
          <div className="h-[400px]">
            <DisbursementChart dataset={disbursementData} height={400} />
          </div>
        </div>

        {/* New Registrations Card with Date Filter and Pagination */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>New Registered Members</CardTitle>
              <div className="flex items-center space-x-2">
                <DatePickerButton
                  selected={regDateFilter}
                  onChange={setRegDateFilter}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Group Name</TableHead>
                  <TableHead>Registration Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedMembers
                  .filter(
                    (reg) =>
                      !regDateFilter ||
                      new Date(reg.createdAt || reg.registrationDate).toDateString() ===
                        regDateFilter.toDateString()
                  )
                  .slice(0, showAllRegistrations ? undefined : 5)
                  .map((registration) => (
                    <TableRow key={registration.member_id || registration.id}>
                      <TableCell className="font-medium">
                        {registration.name}
                      </TableCell>
                      <TableCell>{registration.group?.name || registration.groupName || "-"}</TableCell>
                      <TableCell>
                        {new Date(registration.createdAt || registration.registrationDate).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                {sortedMembers.filter(
                  (reg) =>
                    !regDateFilter ||
                    new Date(reg.createdAt || reg.registrationDate).toDateString() ===
                      regDateFilter.toDateString()
                ).length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center py-4 text-muted-foreground"
                    >
                      No registrations found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            {sortedMembers.length > 5 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAllRegistrations(!showAllRegistrations)}
                className="border boredr-gray-300 hover:border-gray-500 text-gray-700 hover:text-gray-900"
              >
                {showAllRegistrations ? "Show Less" : "Show More"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Payments Collected Card with Date Filter and Pagination */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Payments Collected</CardTitle>
              <div className="flex items-center space-x-2">
                <DatePickerButton
                  selected={paymentDateFilter}
                  onChange={setPaymentDateFilter}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments
                  .filter(
                    (payment) =>
                      !paymentDateFilter ||
                      new Date(payment.time).toDateString() ===
                        paymentDateFilter.toDateString()
                  )
                  .slice(0, showAllPayments ? undefined : 5)
                  .map((payment, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">
                        {payment.member}
                      </TableCell>
                      <TableCell>Tsh {Number(payment.amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            payment.type === "normal" ? "default" : "secondary"
                          }
                        >
                          {payment.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {payment.time ? new Date(payment.time).toLocaleString() : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                {payments.filter(
                  (payment) =>
                    !paymentDateFilter ||
                    new Date(payment.time).toDateString() ===
                      paymentDateFilter.toDateString()
                ).length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-4 text-muted-foreground"
                    >
                      No payments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            {payments.length > 5 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAllPayments(!showAllPayments)}
                className="border boredr-gray-300 hover:border-gray-500 text-gray-700 hover:text-gray-900"
              >
                {showAllPayments ? "Show Less" : "Show More"}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
