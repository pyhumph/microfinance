// components/CustomDatePicker.tsx
import DatePicker from "react-datepicker";
import React from "react";
import "react-datepicker/dist/react-datepicker.css";

type CustomDatePickerProps = {
  selectedDate: Date | null;
  onDateChange: (date: Date | null) => void;
  inline?: boolean;
};

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  selectedDate,
  onDateChange,
  inline = false,
}) => {
  return (
    <DatePicker
      selected={selectedDate}
      onChange={onDateChange}
      inline={inline}
    />
  );
};

export default CustomDatePicker;
