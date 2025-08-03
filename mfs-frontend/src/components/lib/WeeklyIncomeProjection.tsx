import { LineChart } from "@mui/x-charts/LineChart";

interface WeeklyIncomeProjectionProps {
  data: { week: string; projected: number; actual: number | null }[];
}

export default function WeeklyIncomeProjection({ data }: WeeklyIncomeProjectionProps) {
  return (
    <div>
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
        dataset={data}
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
      {(!data || data.length === 0) && (
        <div className="text-center text-gray-400 mt-8">No weekly income data available.</div>
      )}
    </div>
  );
}
