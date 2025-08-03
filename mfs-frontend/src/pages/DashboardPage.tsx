import { useState } from "react";
import Layout from "../components/common/Layout";
import { Box, Typography, Grid, Paper, Avatar } from "@mui/material";
import { LineChart, BarChart } from "@mui/x-charts";
import { ScatterChart } from "@mui/x-charts/ScatterChart"; // Alternative to RadarChart in v8
import { DollarSign, Shield, BarChart3 } from "lucide-react";
import DateRangePicker from "../components/shared/DateRangePicker";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";


const kpiCards = [
  {
    label: "Balance Status",
    value: "TSh 120,459,700",
    icon: <DollarSign color="#6C63FF" />,
    sub: "Current Balance",
    percent: "65% Usages",
    percentColor: "#4CAF50",
    remaining: "35% Remaining",
    remainingColor: "#F44336",
  },
  {
    label: "Revenue",
    value: "TSh 28,340,000",
    icon: <BarChart3 color="#6C63FF" />,
    sub: "Last 2 months",
    percent: "75% Usages",
    percentColor: "#4CAF50",
    remaining: "25% Remaining",
    remainingColor: "#F44336",
  },
  {
    label: "Saving",
    value: "TSh 10,120,500",
    icon: <Shield color="#6C63FF" />,
    sub: "Last 2 months",
    percent: "60% Usages",
    percentColor: "#F44336",
    remaining: "40% Remaining",
    remainingColor: "#4CAF50",
  },
];

const statisticsData = [
  { month: "Jan", income: 30, earning: 20 },
  { month: "Feb", income: 40, earning: 25 },
  { month: "Mar", income: 35, earning: 30 },
  { month: "Apr", income: 50, earning: 40 },
  { month: "May", income: 45, earning: 35 },
  { month: "Jun", income: 60, earning: 50 },
  { month: "Jul", income: 70, earning: 55 },
  { month: "Aug", income: 65, earning: 60 },
  { month: "Sep", income: 80, earning: 70 },
  { month: "Oct", income: 75, earning: 65 },
  { month: "Nov", income: 90, earning: 80 },
  { month: "Dec", income: 100, earning: 90 },
];

const activityData = [
  { month: "Aug", value: 609 },
  { month: "Sep", value: 2390 },
  { month: "Oct", value: 705 },
];

const yearlyExpenseData = [
  { year: 2015, Jan: 400, Feb: 300, Mar: 200, Apr: 278, May: 189 },
  { year: 2016, Jan: 500, Feb: 400, Mar: 300, Apr: 378, May: 289 },
  { year: 2017, Jan: 600, Feb: 500, Mar: 400, Apr: 478, May: 389 },
];

export default function DashboardPage() {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });

  return (
    <Layout userRole={getUserRole() || "admin"}>
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
          p: 4,
        }}
      >
        <Box maxWidth="xl" mx="auto">
          <Typography variant="h4" fontWeight={700} mb={3} color="#222">
            Dashboard
          </Typography>

          {/* KPI Cards */}
          <Grid container spacing={3} mb={3}>
            {kpiCards.map((card, idx) => (
              <Grid item key={idx} xs={12} sm={6} md={4}>
                <Paper
                  elevation={2}
                  sx={{
                    borderRadius: 3,
                    p: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: "#f3f0ff",
                      color: "#6C63FF",
                      width: 48,
                      height: 48,
                    }}
                  >
                    {card.icon}
                  </Avatar>
                  <Box>
                    <Typography
                      variant="subtitle2"
                      color="#888"
                      fontWeight={500}
                    >
                      {card.label}
                    </Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {card.value}
                    </Typography>
                    <Typography variant="body2" color="#888">
                      {card.sub}
                    </Typography>
                    <Box display="flex" gap={1} mt={1}>
                      <Typography variant="caption" color={card.percentColor}>
                        {card.percent}
                      </Typography>
                      <Typography variant="caption" color={card.remainingColor}>
                        {card.remaining}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Charts Row 1 */}
          <Grid container spacing={3} mb={3}>
            <Grid item xs={12} md={8}>
              <Paper elevation={2} sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="subtitle1" fontWeight={600} mb={2}>
                  Statistics
                </Typography>
                <LineChart
                  series={[
                    {
                      data: statisticsData.map((d) => d.income),
                      label: "Income",
                      color: "#6C63FF",
                    },
                    {
                      data: statisticsData.map((d) => d.earning),
                      label: "Earning",
                      color: "#00C9A7",
                    },
                  ]}
                  xAxis={[
                    {
                      scaleType: "point",
                      data: statisticsData.map((d) => d.month),
                    },
                  ]}
                  height={300}
                  grid={{ vertical: true, horizontal: true }}
                />
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="subtitle1" fontWeight={600} mb={2}>
                  Performance
                </Typography>
                <ScatterChart
                  series={[
                    {
                      data: statisticsData.map((d, index) => ({
                        x: d.income,
                        y: d.earning,
                        id: index,
                      })),
                      label: "Income vs Earning",
                      color: "#6C63FF",
                    },
                  ]}
                  height={300}
                />
              </Paper>
            </Grid>
          </Grid>

          {/* Charts Row 2 */}
          <Grid container spacing={3} mb={3}>
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="subtitle1" fontWeight={600} mb={2}>
                  Activity (Last 3 Months)
                </Typography>
                <BarChart
                  series={[
                    {
                      data: activityData.map((d) => d.value),
                      label: "Activity",
                      color: "#6C63FF",
                    },
                  ]}
                  xAxis={[
                    {
                      scaleType: "band",
                      data: activityData.map((d) => d.month),
                    },
                  ]}
                  height={300}
                />
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="subtitle1" fontWeight={600} mb={2}>
                  Yearly Expense
                </Typography>
                <BarChart
                  series={[
                    {
                      data: yearlyExpenseData.map((d) => d.Jan),
                      label: "Jan",
                      color: "#6C63FF",
                    },
                    {
                      data: yearlyExpenseData.map((d) => d.Feb),
                      label: "Feb",
                      color: "#00C9A7",
                    },
                    {
                      data: yearlyExpenseData.map((d) => d.Mar),
                      label: "Mar",
                      color: "#FFB347",
                    },
                    {
                      data: yearlyExpenseData.map((d) => d.Apr),
                      label: "Apr",
                      color: "#FF6F91",
                    },
                    {
                      data: yearlyExpenseData.map((d) => d.May),
                      label: "May",
                      color: "#845EC2",
                    },
                  ]}
                  xAxis={[
                    {
                      scaleType: "band",
                      data: yearlyExpenseData.map((d) => d.year.toString()),
                    },
                  ]}
                  height={300}
                />
              </Paper>
            </Grid>
          </Grid>

          {/* Date Range Picker */}
          <Paper elevation={2} sx={{ borderRadius: 3, p: 3, mt: 3 }}>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
          </Paper>
        </Box>
      </Box>
    </Layout>
  );
}

