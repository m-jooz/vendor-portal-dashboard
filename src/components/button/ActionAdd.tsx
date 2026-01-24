import { PlusCircleFilled } from "@ant-design/icons";
import { Button } from "antd";
import { t } from "i18next";
import React from "react";
import { useTranslation } from "react-i18next";
type ActionAddProps = {
  title: string;
} & React.ComponentProps<typeof Button>;
function ActionAdd(props: ActionAddProps) {
  const { t } = useTranslation();
  return (
    <Button className="btn-add" type="primary" icon={<PlusCircleFilled />} {...props}>
      {t(props.title)}
    </Button>
  );
}

export default ActionAdd;
