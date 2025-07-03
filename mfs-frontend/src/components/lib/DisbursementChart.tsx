import * as React from "react";
import { BarChart } from "@mui/x-charts/BarChart";

interface DisbursementData {
  month: string;
  [branch: string]: number | string;
}

interface DisbursementChartProps {
  dataset?: DisbursementData[];
  branchNames?: { [key: string]: string };
  colors?: { [key: string]: string };
  height?: number;
  width?: number;
}

const defaultDataset: DisbursementData[] = [
  { month: "Jan", week1: 12500, week2: 9800, week3: 14200, week4: 11500 },
  { month: "Feb", week1: 11000, week2: 10500, week3: 13800, week4: 12200 },
  { month: "Mar", week1: 15200, week2: 11200, week3: 16500, week4: 14800 },
  { month: "Apr", week1: 13500, week2: 12500, week3: 14800, week4: 13200 },
  { month: "May", week1: 14200, week2: 11800, week3: 17200, week4: 15500 },
  { month: "Jun", week1: 12800, week2: 13200, week3: 15500, week4: 14200 },
  { month: "Jul", week1: 16500, week2: 14200, week3: 18800, week4: 17500 },
  { month: "Aug", week1: 15800, week2: 12800, week3: 16200, week4: 14800 },
  { month: "Sep", week1: 17200, week2: 15200, week3: 17500, week4: 16200 },
  { month: "Oct", week1: 18500, week2: 16500, week3: 19200, week4: 17800 },
  { month: "Nov", week1: 16200, week2: 14800, week3: 16800, week4: 15500 },
  { month: "Dec", week1: 19500, week2: 17200, week3: 20500, week4: 18800 },
];

const defaultBranchNames: Record<string, string> = {
  week1: "First Week",
  week2: "Second Week",
  week3: "Third Week",
  week4: "Fourth Week",
};

const defaultColors: Record<string, string> = {
  week1: "#1976d2",
  week2: "#ff9800",
  week3: "#4caf50",
  week4: "#9c27b0",
};

const currencyFormatter = (value: number | null) =>
  value !== null && value !== undefined ? `$${value.toLocaleString()}` : "";

const DisbursementChart: React.FC<DisbursementChartProps> = ({
  dataset = defaultDataset,
  branchNames = defaultBranchNames,
  colors = defaultColors,
  height = 400,
  width,
}) => {
  const branchKeys =
    dataset.length > 0
      ? Object.keys(dataset[0]).filter((key) => key !== "month")
      : [];

  return (
    <BarChart
      dataset={dataset}
      xAxis={[
        {
          dataKey: "month",
          scaleType: "band",
          label: "Month",
        },
      ]}
      yAxis={[
        {
          label: "Amount Disbursed ($)",
          valueFormatter: currencyFormatter,
          tickMinStep: 5000,
          width: 100,
        },
      ]}
      series={branchKeys.map((branchKey) => ({
        type: "bar",
        dataKey: branchKey,
        label: branchNames[branchKey] || branchKey,
        valueFormatter: currencyFormatter,
        color: colors[branchKey] || "#8884d8",
      }))}
      height={height}
      width={width}
      margin={{ left: 100, right: 50, top: 50, bottom: 70 }}
      slotProps={{
        bar: {},
      }}
    />
  );
};

export default DisbursementChart;
