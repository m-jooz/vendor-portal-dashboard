import { Button, Popconfirm } from "antd";
import { DeleteOutlined } from "@ant-design/icons";

import React from "react";
import { useTranslation } from "react-i18next";
type ActionDeleteProps = {
  loading?: boolean;
} & React.ComponentProps<typeof Popconfirm>;
function ActionDelete(props: ActionDeleteProps) {
  const { t } = useTranslation();
  const { loading, ...popProps } = props;

  return (
    <Popconfirm
      {...popProps}
      title={t("areYouSure")}
      okText={t("yes")}
      {...(loading !== undefined ? { okButtonProps: { loading } } : {})}
      cancelText={t("no")}
    >
      <Button
        style={{
          border: "none",
        }}
        danger
        type="text"
        icon={<DeleteOutlined />}
      />
    </Popconfirm>
  );
}

export default ActionDelete;
