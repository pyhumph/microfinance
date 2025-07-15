import { Input } from "../ui/Input";
import { useState, useEffect } from "react";

interface MoneyInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  min?: number;
  max?: number;
}

function formatWithCommas(val: string | number) {
  if (val === "" || val === null || val === undefined) return "";
  // Only format as integer, no decimals
  const int = val.toString().replace(/\..*$/, "");
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export default function MoneyInput({
  value,
  onChange,
  placeholder = "0",
  disabled = false,
  required = false,
  className = "",
  min = 0,
  max,
}: MoneyInputProps) {
  const [displayValue, setDisplayValue] = useState("");

  useEffect(() => {
    setDisplayValue(value ? formatWithCommas(Math.floor(value)) : "");
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove non-digit characters
    const inputValue = e.target.value.replace(/\D/g, "");
    setDisplayValue(formatWithCommas(inputValue));
    const numValue = parseInt(inputValue, 10) || 0;
    if (numValue >= min && (!max || numValue <= max)) {
      onChange(numValue);
    }
  };

  const handleBlur = () => {
    const raw = displayValue.replace(/\D/g, "");
    const numValue = parseInt(raw, 10) || 0;
    setDisplayValue(numValue ? formatWithCommas(numValue) : "");
    onChange(numValue);
  };

  return (
    <div className="relative">
      <Input
        type="text"
        min={min}
        max={max}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={`pr-12 ${className}`}
        inputMode="numeric"
        autoComplete="off"
      />
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
        TZS
      </div>
    </div>
  );
}

