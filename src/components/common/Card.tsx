import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  onClick,
}) => {
  const Component = hover || onClick ? motion.div : 'div';
  const motionProps = hover || onClick ? {
    whileHover: { scale: 1.02, y: -4 },
    transition: { duration: 0.2 }
  } : {};

  return (
    <Component
      className={`bg-white/95 backdrop-blur-xl rounded-3xl border border-gray-100/50 shadow-soft hover:shadow-large transition-all duration-300 p-6 ${
        onClick ? 'cursor-pointer hover:border-primary-200 hover:scale-[1.02]' : ''
      } ${className}`}
      onClick={onClick}
      {...motionProps}
    >
      {children}
    </Component>
  );
};
