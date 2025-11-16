import { type ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  isLoading?: boolean;
}

const BASE_CLASSES = `
  inline-flex
  items-center
  justify-center
  rounded-lg
  font-medium
  text-sm
  transition-colors
  duration-150
`;

const VARIANT_CLASSES = {
  primary: `
    bg-blue-600
    text-white
    hover:bg-blue-700
    focus:ring-blue-500
    disabled:bg-blue-300
  `,
  secondary: `
    bg-white
    border
    border-gray-300
    text-gray-700
    hover:bg-gray-50
    focus:ring-blue-500
    disabled:bg-white
    disabled:text-gray-500
    disabled:border-gray-200
  `,
};

const SIZE_CLASSES = {
  default: 'px-4 py-2',
  small: 'px-3 py-1.5',
};

const Button = ({
  children,
  className = '',
  variant = 'secondary',
  fullWidth,
  isLoading,
  disabled,
  type = 'button',
  ...props
}: ButtonProps): JSX.Element => {
  return (
    <button
      type={type}
      className={`
        ${BASE_CLASSES}
        ${VARIANT_CLASSES[variant]}
        ${SIZE_CLASSES.default}
        ${fullWidth ? 'w-full' : ''}
        disabled:cursor-not-allowed
        disabled:opacity-50
        focus:outline-none
        focus:ring-2
        focus:ring-offset-2
        ${className}
      `}
      {...props}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <svg
          className="animate-spin h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;