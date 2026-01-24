import React, { useEffect, useState } from "react";
import { Select, Input } from "antd";
import "./phoneNumberInput.scss";

type CountryOptionProps = {
  label: string;
  value: string;
  mask: string;
  length: number;
};

const countryOptions: CountryOptionProps[] = [
  { label: "+964 (Iraq)", value: "+964", mask: "999 999 9999", length: 10 },
  { label: "+971 (UAE)", value: "+971", mask: "99 999 9999", length: 9 },
  { label: "+963 (SY)", value: "+963", mask: "99 999 9999", length: 9 },
];

// Format phone based on mask
const applyMask = (digits: string, mask: string): string => {
  let result = "";
  let digitIndex = 0;

  for (let i = 0; i < mask.length && digitIndex < digits.length; i++) {
    if (mask[i] === "9") {
      result += digits[digitIndex++];
    } else {
      result += mask[i];
    }
  }

  return result;
};

// Remove non-digits
const stripNonDigits = (str: string): string => str.replace(/\D/g, "");
type PhoneNumberInputProps = {
  value?: string;
  onChange?: (value: string) => void;
};
const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({ value = "", onChange }) => {
  const [countryCode, setCountryCode] = useState("+964");
  const [phoneDigits, setPhoneDigits] = useState("");

  // Parse value on mount or value change
  useEffect(() => {
    if (value) {
      const match = countryOptions.find((opt) => value.startsWith(opt.value));
      if (match) {
        setCountryCode(match.value);
        setPhoneDigits(value.slice(match.value.length));
      }
    }
  }, [value]);

  // Combine and propagate raw value to parent
  useEffect(() => {
    const raw = stripNonDigits(phoneDigits);
    if (onChange) {
      onChange(countryCode + raw);
    }
  }, [countryCode, phoneDigits, onChange]);

  const currentMask = countryOptions.find((opt) => opt.value === countryCode)?.mask || "";

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = stripNonDigits(e.target.value);
    setPhoneDigits(raw);
  };

  const handleCountryChange = (code: string) => {
    setCountryCode(code);
  };

  return (
    <Input.Group compact className="phone-number-container">
      <Select
        value={countryCode}
        onChange={handleCountryChange}
        options={countryOptions}
        style={{ width: "30%" }}
      />
      <Input
        type="tel"
        value={applyMask(stripNonDigits(phoneDigits), currentMask)}
        onChange={handlePhoneChange}
        style={{ width: "70%" }}
        placeholder={currentMask}
      />
    </Input.Group>
  );
};

export default PhoneNumberInput;
