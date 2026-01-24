import { Button, Tooltip } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import React from "react";
import { useTranslation } from "react-i18next";
type ActionViewProps = React.ComponentProps<typeof Button>;
function ActionView(props: ActionViewProps) {
  const { t } = useTranslation();
  return (
    <Tooltip title={t("view")}>
      <Button
        {...props}
        style={{
          backgroundColor: "#4A5486",
          color: "white",
        }}
        icon={<EyeOutlined />}
      />
    </Tooltip>
  );
}

export default ActionView;
