import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {label}
        </label>
      )}
      <input
        className={`w-full px-4 py-3 rounded-xl border-2 font-body transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent hover:shadow-soft ${
          error
            ? 'border-error focus:ring-error bg-error/5'
            : 'border-gray-200 hover:border-primary-300 focus:border-primary-500 bg-white'
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-error font-medium">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
};
