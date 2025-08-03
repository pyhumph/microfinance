import { PieChart } from "@mui/x-charts/PieChart";

// Format values as currency
const valueFormatter = (params: { value: number }) => {
  const amount = params.value;
  if (typeof amount !== 'number') return '';
  return Number.isInteger(amount)
    ? `${amount.toLocaleString()}Tsh`
    : `${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}Tsh`;
};

export default function RevenuePieChart({ formFee, processingFee, interestFee }: { formFee: number, processingFee: number, interestFee: number }) {
  const revenueData = [
    { id: 0, value: formFee, label: "Form Fee Income" },
    { id: 1, value: processingFee, label: "Processing Fee (7%)" },
    { id: 2, value: interestFee, label: "Interest Fee" },
  ];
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
