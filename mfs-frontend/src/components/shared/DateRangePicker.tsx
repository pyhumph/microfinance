import { useState } from "react";
import { Input } from "../ui/Input";
import { Calendar } from "lucide-react";

interface DateRange {
  startDate: string;
  endDate: string;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  disabled?: boolean;
  className?: string;
}

export default function DateRangePicker({ 
  value, 
  onChange, 
  disabled = false,
  className = "" 
}: DateRangePickerProps) {
  const handleStartDateChange = (date: string) => {
    onChange({ ...value, startDate: date });
  };

  const handleEndDateChange = (date: string) => {
    onChange({ ...value, endDate: date });
  };

  const getQuickRanges = () => {
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const lastQuarter = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);

    return [
      {
        label: "Today",
        startDate: today.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      },
      {
        label: "Last 7 Days",
        startDate: lastWeek.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      },
      {
        label: "Last 30 Days",
        startDate: lastMonth.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      },
      {
        label: "Last Quarter",
        startDate: lastQuarter.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      },
    ];
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">Date Range</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <Input
            type="date"
            value={value.startDate}
            onChange={(e) => handleStartDateChange(e.target.value)}
            disabled={disabled}
            max={value.endDate}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <Input
            type="date"
            value={value.endDate}
            onChange={(e) => handleEndDateChange(e.target.value)}
            disabled={disabled}
            min={value.startDate}
          />
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {getQuickRanges().map((range) => (
          <button
            key={range.label}
            type="button"
            onClick={() => onChange({ startDate: range.startDate, endDate: range.endDate })}
            disabled={disabled}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            {range.label}
          </button>
        ))}
      </div>
    </div>
  );
} 