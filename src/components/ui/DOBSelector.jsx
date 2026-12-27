import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export const DOBSelector = ({ value, onChange, className }) => {
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() - 10);

  return (
    <div className={`w-full ${className || ''}`}>
      <DatePicker
        selected={value ? new Date(value) : null}
        onChange={(date) => onChange(date ? date.toISOString().split('T')[0] : '')}
        showYearDropdown
        scrollableYearDropdown
        yearDropdownItemNumber={100}
        maxDate={maxDate}
        openToDate={value ? new Date(value) : maxDate}
        placeholderText="Select Date of Birth (min age 10)"
        className="w-full bg-[#F6F6F4] border border-[#DCDCDC] text-[#181818] px-4 py-3 rounded-lg focus:outline-none focus:border-[#202020] transition-all"
        dateFormat="dd/MM/yyyy"
      />
      {/* Global CSS for DatePicker customization to fit the theme */}
      <style>{`
        .react-datepicker-wrapper { width: 100%; }
        .react-datepicker { font-family: inherit; border: 1px solid #DCDCDC; border-radius: 1rem; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1); }
        .react-datepicker__header { background-color: #F6F6F4; border-bottom: 1px solid #EEEEEC; border-top-left-radius: 1rem !important; border-top-right-radius: 1rem !important; }
        .react-datepicker__current-month, .react-datepicker-time__header, .react-datepicker-year-header { color: #181818; }
        .react-datepicker__day-name, .react-datepicker__day, .react-datepicker__time-name { color: #555555; }
        .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected { background-color: #202020; color: white; }
      `}</style>
    </div>
  );
};
