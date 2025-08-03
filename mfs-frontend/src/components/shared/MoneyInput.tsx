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
  step?: number;
}

function formatWithCommas(val: string | number) {
  if (val === "" || val === null || val === undefined) return "";
  
  // Convert to string and handle decimals
  const str = val.toString();
  const parts = str.split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1] || '';
  
  // Format integer part with commas
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  
  // Return with decimal part if it exists
  return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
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
  step = 0.01,
}: MoneyInputProps) {
  const [displayValue, setDisplayValue] = useState("");

  useEffect(() => {
    if (value === 0) {
      setDisplayValue("");
    } else {
      setDisplayValue(formatWithCommas(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Allow digits, commas, and one decimal point
    const cleanValue = inputValue.replace(/[^\d,.]/g, "");
    
    // Ensure only one decimal point
    const parts = cleanValue.split('.');
    if (parts.length > 2) return;
    
    // Remove commas from decimal part
    if (parts.length === 2) {
      const decimalPart = parts[1].replace(/,/g, "");
      if (decimalPart.length > 2) return; // Limit to 2 decimal places
      const formattedValue = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + decimalPart;
      setDisplayValue(formattedValue);
    } else {
      // Only integer part
      const formattedValue = cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setDisplayValue(formattedValue);
    }
    
    // Convert to number for validation
    const numValue = parseFloat(cleanValue.replace(/,/g, "")) || 0;
    
    if (numValue >= min && (!max || numValue <= max)) {
      onChange(numValue);
    }
  };

  const handleBlur = () => {
    const raw = displayValue.replace(/,/g, "");
    const numValue = parseFloat(raw) || 0;
    
    if (numValue === 0) {
      setDisplayValue("");
    } else {
      setDisplayValue(formatWithCommas(numValue));
    }
    
    onChange(numValue);
  };

  return (
    <div className="relative">
      <Input
        type="text"
        min={min}
        max={max}
        step={step}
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

