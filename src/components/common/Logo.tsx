import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', className = '' }) => {
  const sizeStyles = {
    sm: 'h-8',
    md: 'h-12',
    lg: 'h-16',
    xl: 'h-24',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <img
        src="https://i.imgur.com/6JJg22S.png"
        alt="SkillMate"
        className={`${sizeStyles[size]} object-contain`}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      <span className={`font-heading font-bold ${textSizes[size]} bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent`}>
        SkillMate
      </span>
    </div>
  );
};
