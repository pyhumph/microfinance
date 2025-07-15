import { PieChart } from "@mui/x-charts/PieChart";

// Custom data for microfinance revenue breakdown
const revenueData = [
  { id: 0, value: 65000, label: "Form Fee Income" },
  { id: 1, value: 20000, label: "Loan Interest" },
  { id: 2, value: 10000, label: "Interest Fee" },
  { id: 3, value: 5000, label: "Other Income" },
];

// Format values as currency
const valueFormatter = (params: { value: number }) => {
  const amount = params.value;
  if (typeof amount !== 'number') return '';
  return Number.isInteger(amount)
    ? `${amount.toLocaleString()}Tsh`
    : `${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}Tsh`;
};

export default function RevenuePieChart() {
  return (
    <PieChart
      series={[
        {
          data: revenueData,
          highlightScope: { fade: "global", highlight: "item" },
          faded: { innerRadius: 30, additionalRadius: -30, color: "gray" },
          valueFormatter,
          innerRadius: 40, // Optional: Makes it a donut chart
          paddingAngle: 2, // Spacing between segments
          cornerRadius: 5, // Rounded segment edges
        },
      ]}
      height={300}
      width={400}
      slotProps={{
        legend: {
          direction: "horizontal", // Horizontal legend
          position: { vertical: "bottom", horizontal: "center" }, // Legend placement
        },
      }}
    />
  );
}
