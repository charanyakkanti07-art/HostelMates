import React from 'react';
import { Button as BsButton, ButtonProps as BsButtonProps, Spinner } from 'react-bootstrap';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface ButtonProps extends Omit<BsButtonProps, 'variant' | 'size'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'outline-primary' | 'outline-secondary' | 'danger' | 'ghost' | 'default' | 'destructive';
  size?: 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
}

const getVariant = (variant?: string) => {
  if (variant === 'destructive') return 'danger';
  if (variant === 'default') return 'primary';
  if (variant === 'ghost') return 'light';
  if (variant === 'outline') return 'outline-primary';
  return variant || 'primary';
};

const getSize = (size?: string) => (size === 'sm' || size === 'lg' ? size : undefined);

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <BsButton
        ref={ref}
        variant={getVariant(variant)}
        size={getSize(size)}
        className={className}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
            className="me-2"
          />
        )}
        {children}
      </BsButton>
    );
  }
);
Button.displayName = 'Button';

export { Button };
