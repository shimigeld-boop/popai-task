import { useCallback, useMemo, useState } from "react";
import Input from "./Input";

export interface Filters {
  call_id: string;
  user_id: string;
  startDate: string;
  endDate: string;
}

interface FiltersPanelProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  className?: string;
}

const FiltersPanel = ({ 
  filters, 
  onFilterChange,
  className = "" 
}: FiltersPanelProps): JSX.Element => {
  const [errors, setErrors] = useState<Partial<Record<keyof Filters, string>>>({});

  const validateDateRange = (startDate: string, endDate: string): boolean => {
    if (!startDate || !endDate) return true;
    return new Date(startDate) <= new Date(endDate);
  };

  const validateInput = (key: keyof Filters, value: string): string => {
    switch (key) {
      case 'call_id':
      case 'user_id':
        return value.length > 50 ? 'Maximum length exceeded (50 characters)' : '';
      case 'startDate':
      case 'endDate':
        if (!value) return '';
        const date = new Date(value);
        if (isNaN(date.getTime())) return 'Invalid date';
        if (key === 'endDate' && !validateDateRange(filters.startDate, value)) {
          return 'End date must be after start date';
        }
        return '';
      default:
        return '';
    }
  };

  const update = useCallback((key: keyof Filters, value: string) => {
    const error = validateInput(key, value);
    setErrors(prev => ({
      ...prev,
      [key]: error
    }));

    if (!error) {
      onFilterChange({ ...filters, [key]: value });
    }
  }, [filters, onFilterChange]);

  const isEndDateDisabled = useMemo(() => !filters.startDate, [filters.startDate]);

  return (
    <div className={`w-full ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
          id="call_id"
          label="Call ID"
          value={filters.call_id}
          onChange={(value) => update("call_id", value)}
          error={errors.call_id}
          placeholder="Enter Call ID"
          maxLength={50}
        />

        <Input
          id="user_id"
          label="User ID"
          value={filters.user_id}
          onChange={(value) => update("user_id", value)}
          error={errors.user_id}
          placeholder="Enter User ID"
          maxLength={50}
        />

        <Input
          id="startDate"
          label="Start Date"
          type="date"
          value={filters.startDate}
          onChange={(value) => update("startDate", value)}
          error={errors.startDate}
          pattern="\d{2}/\d{2}/\d{4}"
          placeholder="DD/MM/YYYY"
        />

        <Input
          id="endDate"
          label="End Date"
          type="date"
          value={filters.endDate}
          onChange={(value) => update("endDate", value)}
          error={errors.endDate}
          disabled={isEndDateDisabled}
          min={filters.startDate}
          pattern="\d{2}/\d{2}/\d{4}"
          helperText={isEndDateDisabled ? "Please select a start date first" : undefined}
        />
      </div>
    </div>
  );
};

export default FiltersPanel;