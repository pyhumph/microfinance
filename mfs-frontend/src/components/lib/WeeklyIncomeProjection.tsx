import { LineChart } from "@mui/x-charts/LineChart";
// import { Typography } from "@mui/material";

// Sample data for weekly income projection (replace with API data)
const weeklyData = [
  { week: "Week 1", projected: 4200, actual: 3900 },
  { week: "Week 2", projected: 4800, actual: 4500 },
  { week: "Week 3", projected: 5200, actual: null }, // Future week (no actual data)
  { week: "Week 4", projected: 5800, actual: null },
];

export default function WeeklyIncomeProjection() {
  return (
    <div>
      {/* <Typography variant="h6" gutterBottom>
        Weekly Income Projection
      </Typography> */}
      <LineChart
        xAxis={[
          {
            dataKey: "week",
            scaleType: "band",
            label: "Week",
          },
        ]}
        yAxis={[
          {
            label: "Amount (Tsh)",
            valueFormatter: (value: number) => {
              if (typeof value !== 'number') return '';
              return Number.isInteger(value)
                ? `${value.toLocaleString()}Tsh`
                : `${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}Tsh`;
            },
          },
        ]}
        series={[
          {
            dataKey: "projected",
            label: "Projected Income",
            color: "#8884d8",
            showMark: true,
            curve: "linear",
          },
          {
            dataKey: "actual",
            label: "Actual Income",
            color: "#82ca9d",
            showMark: true,
          },
        ]}
        dataset={weeklyData}
        height={350}
        margin={{ left: 70, right: 30, top: 30, bottom: 50 }}
        slotProps={{
          legend: {
            direction: "horizontal",
            position: { vertical: "top", horizontal: "end" },
          },
          tooltip: {},
        }}
      />
    </div>
  );
}
