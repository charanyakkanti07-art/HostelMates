import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface LoaderProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Loader: React.FC<LoaderProps> = ({ className, size = 'md' }) => {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className={cn("flex justify-center items-center w-full h-full p-4", className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className={cn(
          "rounded-full border-primary/30 border-t-primary",
          sizes[size]
        )}
      />
    </div>
  );
};
