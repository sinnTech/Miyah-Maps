
import React from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  id: string;
  options: SelectOption[];
  error?: string;
}

const Select: React.FC<SelectProps> = ({ label, id, options, error, className = '', ...props }) => {
  const baseStyles = 'block w-full pl-4 pr-10 py-2.5 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md shadow-sm';
  const errorStyles = 'border-red-500 focus:ring-red-500 focus:border-red-500';
  const labelStyles = 'block text-sm font-medium text-gray-800 mb-1'; // Stronger label text

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={id} className={labelStyles}>
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={`${baseStyles} ${error ? errorStyles : ''} ${className}`}
          aria-invalid={!!error} // Added for accessibility
          aria-describedby={error ? `${id}-error` : undefined} // Added for accessibility
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
          <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default Select;
