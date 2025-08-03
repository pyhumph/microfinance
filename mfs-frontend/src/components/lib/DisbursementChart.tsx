import * as React from "react";
import { BarChart } from "@mui/x-charts/BarChart";

interface DisbursementData {
  month: string;
  [branch: string]: number | string;
}

interface DisbursementChartProps {
  dataset: DisbursementData[];
  branchNames?: { [key: string]: string };
  colors?: { [key: string]: string };
  height?: number;
  width?: number;
}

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
  dataset,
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
    <div>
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
            label: "Amount Disbursed (Tsh)",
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
        }))}
        height={height}
        width={width}
        margin={{ left: 100, right: 50, top: 50, bottom: 70 }}
        slotProps={{
          bar: {},
        }}
      />
      {(!dataset || dataset.length === 0) && (
        <div className="text-center text-gray-400 mt-8">No disbursement data available.</div>
      )}
    </div>
  );
};

export default DisbursementChart;
