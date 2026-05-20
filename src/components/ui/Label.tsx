import React from 'react';
import { Form, FormLabelProps } from 'react-bootstrap';

const Label = React.forwardRef<HTMLLabelElement, FormLabelProps & React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <Form.Label
      ref={ref}
      className={`fw-medium mb-1 ${className || ''}`}
      {...props}
    />
  )
);
Label.displayName = 'Label';

export { Label };
