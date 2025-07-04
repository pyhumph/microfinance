import * as React from "react";
import { LineChart } from "@mui/x-charts/LineChart";
import {
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";

// Sample data for daily income (replace with API data)
const monthlyData = {
  January: {
    "Week 1": [
      { day: "Mon", income: 14200 },
      { day: "Tue", income: 18500 },
      { day: "Wed", income: 15300 },
      { day: "Thu", income: 22100 },
      { day: "Fri", income: 19200 },
      { day: "Sat", income: 8200 },
      { day: "Sun", income: 4500 },
    ],
    "Week 2": [
      { day: "Mon", income: 13800 },
      { day: "Tue", income: 17200 },
      { day: "Wed", income: 16100 },
      { day: "Thu", income: 20800 },
      { day: "Fri", income: 18400 },
      { day: "Sat", income: 9100 },
      { day: "Sun", income: 5200 },
    ],
    "Week 3": [
      { day: "Mon", income: 15600 },
      { day: "Tue", income: 19400 },
      { day: "Wed", income: 14700 },
      { day: "Thu", income: 23200 },
      { day: "Fri", income: 20300 },
      { day: "Sat", income: 7800 },
      { day: "Sun", income: 6300 },
    ],
    "Week 4": [
      { day: "Mon", income: 12100 },
      { day: "Tue", income: 16200 },
      { day: "Wed", income: 14200 },
      { day: "Thu", income: 19800 },
      { day: "Fri", income: 17600 },
      { day: "Sat", income: 6900 },
      { day: "Sun", income: 3800 },
    ],
  },
  February: {
    "Week 1": [
      { day: "Mon", income: 13100 },
      { day: "Tue", income: 16900 },
      { day: "Wed", income: 15800 },
      { day: "Thu", income: 20400 },
      { day: "Fri", income: 14200 },
      { day: "Sat", income: 9200 },
      { day: "Sun", income: 0 },
    ],
    "Week 2": [
      { day: "Mon", income: 15200 },
      { day: "Tue", income: 18300 },
      { day: "Wed", income: 15700 },
      { day: "Thu", income: 21700 },
      { day: "Fri", income: 19100 },
      { day: "Sat", income: 8400 },
      { day: "Sun", income: 5700 },
    ],
    "Week 3": [
      { day: "Mon", income: 14400 },
      { day: "Tue", income: 19200 },
      { day: "Wed", income: 16300 },
      { day: "Thu", income: 22500 },
      { day: "Fri", income: 19800 },
      { day: "Sat", income: 10500 },
      { day: "Sun", income: 7200 },
    ],
    "Week 4": [
      { day: "Mon", income: 12800 },
      { day: "Tue", income: 17600 },
      { day: "Wed", income: 14900 },
      { day: "Thu", income: 21100 },
      { day: "Fri", income: 18700 },
      { day: "Sat", income: 8100 },
      { day: "Sun", income: 5900 },
    ],
  },
  March: {
    "Week 1": [
      { day: "Mon", income: 14800 },
      { day: "Tue", income: 16400 },
      { day: "Wed", income: 17300 },
      { day: "Thu", income: 22800 },
      { day: "Fri", income: 18200 },
      { day: "Sat", income: 10700 },
      { day: "Sun", income: 5200 },
    ],
    "Week 2": [
      { day: "Mon", income: 13200 },
      { day: "Tue", income: 18700 },
      { day: "Wed", income: 15200 },
      { day: "Thu", income: 21400 },
      { day: "Fri", income: 19300 },
      { day: "Sat", income: 7900 },
      { day: "Sun", income: 6100 },
    ],
    "Week 3": [
      { day: "Mon", income: 16100 },
      { day: "Tue", income: 20300 },
      { day: "Wed", income: 17800 },
      { day: "Thu", income: 24100 },
      { day: "Fri", income: 21200 },
      { day: "Sat", income: 9800 },
      { day: "Sun", income: 6800 },
    ],
    "Week 4": [
      { day: "Mon", income: 15400 },
      { day: "Tue", income: 18200 },
      { day: "Wed", income: 16600 },
      { day: "Thu", income: 21900 },
      { day: "Fri", income: 20400 },
      { day: "Sat", income: 8900 },
      { day: "Sun", income: 7400 },
    ],
  },
};

export default function DailyIncomeChart() {
  const [month, setMonth] = React.useState<string>("January");
  const [week, setWeek] = React.useState<string>("Week 1");

  // Get available weeks for the selected month
  const weeks = Object.keys(monthlyData[month as keyof typeof monthlyData]);

  // Get the dataset for the selected month and week
  const dataset =
    monthlyData[month as keyof typeof monthlyData][
      week as keyof (typeof monthlyData)["January"]
    ];

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <Typography variant="h6">Daily Income (Week View)</Typography>
        <div className="flex gap-2">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Month</InputLabel>
            <Select
              value={month}
              label="Month"
              onChange={(e) => {
                setMonth(e.target.value);
                setWeek("Week 1");
              }}
            >
              {Object.keys(monthlyData).map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Week</InputLabel>
            <Select
              value={week}
              label="Week"
              onChange={(e) => setWeek(e.target.value)}
            >
              {weeks.map((w) => (
                <MenuItem key={w} value={w}>
                  {w}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      </div>

      <div className="h-[300px]">
        <LineChart
          xAxis={[
            {
              dataKey: "day",
              scaleType: "band",
              label: "Day of Week",
            },
          ]}
          yAxis={[
            {
              label: "Income ($)",
              valueFormatter: (value: number) => `$${value.toLocaleString()}`,
            },
          ]}
          series={[
            {
              dataKey: "income",
              label: "Daily Income",
              color: "#4f46e5", // Purple-600
              showMark: true,
            },
          ]}
          dataset={dataset}
          margin={{ left: 70, right: 30, top: 20, bottom: 50 }}
          grid={{ vertical: true, horizontal: true }}
        />
      </div>
    </div>
  );
}
