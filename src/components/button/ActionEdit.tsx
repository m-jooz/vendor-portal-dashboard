import { EditFilled } from "@ant-design/icons";
import { Button, Tooltip } from "antd";
import React from "react";

import { useTranslation } from "react-i18next";

type ActionEditProps = React.ComponentProps<typeof Button>;

function ActionEdit(props: ActionEditProps) {
  const { t } = useTranslation();
  return (
    <Tooltip title={t("edit")}>
      <Button
        {...props}
        style={{
          border: "none",
        }}
        icon={<EditFilled />}
      />
    </Tooltip>
  );
}

export default ActionEdit;
