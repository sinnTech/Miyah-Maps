
import React from 'react';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  id: string;
  error?: string;
}

const TextArea: React.FC<TextAreaProps> = ({ label, id, error, className = '', ...props }) => {
  const baseStyles = 'block w-full px-4 py-2.5 text-base border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500';
  const errorStyles = 'border-red-500 focus:ring-red-500 focus:border-red-500';
  const labelStyles = 'block text-sm font-medium text-gray-800 mb-1'; // Stronger label text

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={id} className={labelStyles}>
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`${baseStyles} ${error ? errorStyles : ''} ${className}`}
        aria-invalid={!!error} // Added for accessibility
        aria-describedby={error ? `${id}-error` : undefined} // Added for accessibility
        {...props}
      />
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default TextArea;
