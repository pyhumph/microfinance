import { PieChart } from "@mui/x-charts/PieChart";

// Custom data for microfinance revenue breakdown
const revenueData = [
  { id: 0, value: 65, label: "Loan Interest" },
  { id: 1, value: 20, label: "Service Fees" },
  { id: 2, value: 10, label: "Late Penalties" },
  { id: 3, value: 5, label: "Other Income" },
];

// Format values as currency
const valueFormatter = (params: { value: number }) =>
  `${params.value.toFixed(2)}Tsh`;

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
