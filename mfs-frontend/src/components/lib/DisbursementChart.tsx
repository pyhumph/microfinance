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
  { month: "Jan", week1: 125000, week2: 98000, week3: 142000, week4: 115000 },
  { month: "Feb", week1: 110000, week2: 105000, week3: 138000, week4: 122000 },
  { month: "Mar", week1: 152000, week2: 112000, week3: 165000, week4: 148000 },
  { month: "Apr", week1: 135000, week2: 125000, week3: 148000, week4: 132000 },
  { month: "May", week1: 142000, week2: 118000, week3: 172000, week4: 155000 },
  { month: "Jun", week1: 128000, week2: 132000, week3: 155000, week4: 142000 },
  { month: "Jul", week1: 165000, week2: 142000, week3: 188000, week4: 175000 },
  { month: "Aug", week1: 158000, week2: 128000, week3: 162000, week4: 148000 },
  { month: "Sep", week1: 172000, week2: 152000, week3: 175000, week4: 162000 },
  { month: "Oct", week1: 185000, week2: 165000, week3: 192000, week4: 178000 },
  { month: "Nov", week1: 162000, week2: 148000, week3: 168000, week4: 155000 },
  { month: "Dec", week1: 195000, week2: 172000, week3: 205000, week4: 188000 },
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

const currencyFormatter = (value: number | null) => {
  if (value === null || value === undefined) return '';
  return Number.isInteger(value)
    ? `${value.toLocaleString()}Tsh`
    : `${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}Tsh`;
};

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
        // color: colors[branchKey] || "#8884d8",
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
