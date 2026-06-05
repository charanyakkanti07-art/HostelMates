import React from 'react';
import { Form } from 'react-bootstrap';

export interface InputProps extends React.ComponentProps<typeof Form.Control> {
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', error, ...props }, ref) => {
    return (
      <>
        <Form.Control
          type={type}
          className={className}
          ref={ref}
          isInvalid={!!error}
          {...props}
        />
        {error && (
            <Form.Control.Feedback type="invalid">
              {error}
            </Form.Control.Feedback>
        )}
      </>
    );
  }
);
Input.displayName = 'Input';

export { Input };
