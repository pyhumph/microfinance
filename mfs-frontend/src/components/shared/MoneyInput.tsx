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
  const [displayValue, setDisplayValue] = useState(value.toString());

  useEffect(() => {
    setDisplayValue(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setDisplayValue(inputValue);

    const numValue = parseFloat(inputValue) || 0;
    if (numValue >= min && (!max || numValue <= max)) {
      onChange(numValue);
    }
  };

  const handleBlur = () => {
    const numValue = parseFloat(displayValue) || 0;
    setDisplayValue(numValue.toFixed(2));
    onChange(numValue);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "TZS",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="relative">
      <Input
        type="number"
        min={min}
        max={max}
        step="0.01"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={`pr-12 ${className}`}
      />
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
        TZS
      </div>
    </div>
  );
}

