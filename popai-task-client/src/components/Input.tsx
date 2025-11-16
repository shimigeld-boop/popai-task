import { type ChangeEvent } from "react";

export const INPUT_BASE_CLASSES = `
  w-full
  border border-gray-300
  rounded-lg 
  px-4 py-2.5 
  text-sm text-gray-700
  bg-white
  placeholder-gray-400
  shadow-sm
  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
  hover:border-gray-400
  transition-all duration-200
  disabled:bg-gray-50 disabled:text-gray-500 disabled:border-gray-200 disabled:cursor-not-allowed
`;

export const ERROR_CLASSES = "border-red-400 focus:ring-red-500 focus:border-red-500 bg-red-50";

interface FormInputProps {
  id: string;
  label?: string;
  type?: "text" | "date" | "search";
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  min?: string;
  pattern?: string;
  className?: string;
  inputClassName?: string;
  helperText?: string;
  onKeyUp?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const Input = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  disabled,
  maxLength,
  min,
  pattern,
  className = "",
  helperText,
  inputClassName = '',
  onKeyUp
}: FormInputProps): JSX.Element => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleClear = () => {
    onChange("");
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={type}
          id={id}
          name={id}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          maxLength={maxLength}
          min={min}
          pattern={pattern}
          className={`${INPUT_BASE_CLASSES} ${error ? ERROR_CLASSES : ''} ${inputClassName}`}
          onKeyUp={onKeyUp}
        />
        {value && !disabled && (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
            aria-label={`Clear ${label}`}
          >
            ✕
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-500 font-medium" role="alert">{error}</p>
      )}
      {helperText && !error && (
        <p className="text-xs text-gray-500 font-medium">{helperText}</p>
      )}
    </div>
  );
};

export default Input;