export default function StatusBadge({ status }) {
  const color =
    status === "paid"
      ? "bg-green-100 text-green-800"
      : status === "overdue"
        ? "bg-red-100 text-red-800"
        : status === "due"
          ? "bg-yellow-100 text-yellow-800"
          : "bg-blue-100 text-blue-800";
  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold ${color}`}>
      {status}
    </span>
  );
}
