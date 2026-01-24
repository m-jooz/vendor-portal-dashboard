import React, { useState, useEffect } from "react";
import { Input, Typography } from "antd";
import { CheckCircleTwoTone, CloseCircleTwoTone } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

const { Text } = Typography;

const getStatus = (password: string) => ({
  length: password.length >= 8,
  uppercase: /[A-Z]/.test(password),
  number: /\d/.test(password),
  symbol: /[^A-Za-z0-9]/.test(password),
});
type PasswordInputProps = {
  value?: string;
  onChange?: (value: string) => void;
};

const PasswordInput = ({ value = "", onChange }: PasswordInputProps) => {
  const { t } = useTranslation();
  const [password, setPassword] = useState(value);
  const [status, setStatus] = useState(getStatus(value));

  useEffect(() => {
    setPassword(value);
  }, [value]);

  useEffect(() => {
    setStatus(getStatus(password));
    if (onChange) {
      onChange(password);
    }
  }, [password, onChange]);
  type RuleProps = {
    valid: boolean;
    label: string;
  };

  const Rule = ({ valid, label }: RuleProps) => (
    <Text type={valid ? "success" : "danger"} style={{ display: "block" }}>
      {valid ? (
        <CheckCircleTwoTone twoToneColor="#52c41a" />
      ) : (
        <CloseCircleTwoTone twoToneColor="#ff4d4f" />
      )}{" "}
      {label}
    </Text>
  );

  return (
    <div>
      <Input.Password
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={t("password")}
      />
      <div style={{ marginTop: 8 }}>
        <Rule valid={status.length} label={t("atLeast8Character")} />
        <Rule valid={status.uppercase} label={t("containsAnUpperCase")} />
        <Rule valid={status.number} label={t("containsANumber")} />
        <Rule valid={status.symbol} label={t("containsASymbol")} />
      </div>
    </div>
  );
};

export default PasswordInput;
