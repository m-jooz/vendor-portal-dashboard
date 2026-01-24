import { Form, InputNumber } from "antd";
import { NamePath } from "antd/es/form/interface";
import React from "react";
type InputNumberFormatterFormProps = {
  label: string;
  name: NamePath;
  required?: boolean;
  max?: number;
  min?: number;
  placeholder?: string;
  initialValue?: number;
  disabled?: boolean;
};

function InputNumberFormatterForm({
  label,
  name,
  required = false,
  max,
  placeholder,
  min = 0,
  initialValue,
  disabled = false,
}: InputNumberFormatterFormProps) {
  return (
    <Form.Item label={label} name={name} required={required} initialValue={initialValue}>
      <InputNumber
        {...(placeholder !== undefined ? { placeholder } : {})}
        formatter={(value) => `${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
        parser={(value) => Number((value ?? "").replace(/\$\s?|(,*)/g, ""))}
        {...(max !== undefined ? { max } : {})}
        min={min}
        disabled={disabled}
      />
    </Form.Item>
  );
}

export default InputNumberFormatterForm;
