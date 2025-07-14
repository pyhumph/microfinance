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
  const [int, dec] = val.toString().split(".");
  const formatted = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dec !== undefined ? `${formatted}.${dec}` : formatted;
}

export default function MoneyInput({
  value,
  onChange,
  placeholder = "0.00",
  disabled = false,
  required = false,
  className = "",
  min = 0,
  max,
}: MoneyInputProps) {
  const [displayValue, setDisplayValue] = useState("");

  useEffect(() => {
    setDisplayValue(value ? formatWithCommas(value.toFixed(2)) : "");
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace(/,/g, "");
    setDisplayValue(formatWithCommas(inputValue));
    const numValue = parseFloat(inputValue) || 0;
    if (numValue >= min && (!max || numValue <= max)) {
      onChange(numValue);
    }
  };

  const handleBlur = () => {
    const raw = displayValue.replace(/,/g, "");
    const numValue = parseFloat(raw) || 0;
    setDisplayValue(numValue ? formatWithCommas(numValue.toFixed(2)) : "");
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
        inputMode="decimal"
        autoComplete="off"
      />
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
        TZS
      </div>
    </div>
  );
}

