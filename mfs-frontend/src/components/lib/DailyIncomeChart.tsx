import * as React from "react";
import { LineChart } from "@mui/x-charts/LineChart";
import {
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";

interface DailyIncomeChartProps {
  data: { day: string; income: number }[];
  weekLabel?: string;
}

export default function DailyIncomeChart({ data, weekLabel }: DailyIncomeChartProps) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <Typography variant="h6">Daily Income {weekLabel ? `(${weekLabel})` : ""}</Typography>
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
              label: "Income (Tsh)",
              valueFormatter: (value: number) => `${value.toLocaleString()} Tsh`,
            },
          ]}
          series={[
            {
              dataKey: "income",
              label: "Daily Income",
              color: "#4f46e5",
              showMark: true,
            },
          ]}
          dataset={data}
          margin={{ left: 70, right: 30, top: 20, bottom: 50 }}
          grid={{ vertical: true, horizontal: true }}
        />
        {(!data || data.length === 0) && (
          <div className="text-center text-gray-400 mt-8">No data available for this week.</div>
        )}
      </div>
    </div>
  );
}
