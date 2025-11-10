import React from 'react';
import { motion } from 'framer-motion';
import { XCircle } from 'lucide-react';

interface ErrorAnimationProps {
  message?: string;
}

export const ErrorAnimation: React.FC<ErrorAnimationProps> = ({
  message = 'Something went wrong',
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 20,
        }}
      >
        <XCircle className="w-24 h-24 text-error" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4 text-xl font-semibold text-gray-800"
      >
        {message}
      </motion.p>
    </div>
  );
};
