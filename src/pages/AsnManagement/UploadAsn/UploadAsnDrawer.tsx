import DrawerDirection from "@/components/drawer/DrawerDirection";
import { Button, Divider, Flex, Space, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { DownloadOutlined, UploadOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

type UploadAsnDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function UploadAsnDrawer({ open, onClose }: UploadAsnDrawerProps) {
  const { t } = useTranslation();

  return (
    <DrawerDirection title={t("uploadAsn")} onClose={onClose} open={open}>
      <Flex vertical gap={16}>
        {/* Header */}
        <Flex justify="space-between" align="flex-start">
          <Space direction="vertical" size={4}>
            <Title level={4} style={{ margin: 0 }}>
              {t("uploadAsn")}
            </Title>
            <Text type="secondary">{t("uploadAsnDescription")}</Text>
          </Space>
          <Button type="default" icon={<DownloadOutlined />} onClick={() => {}}>
            {t("downloadTemplate")}
          </Button>
        </Flex>

        <Divider />

        {/* Upload Area - TODO: Add Upload component */}
        <div
          style={{
            border: "2px dashed #d9d9d9",
            borderRadius: 8,
            padding: 40,
            textAlign: "center",
            background: "#fafafa",
          }}
        >
          <UploadOutlined style={{ fontSize: 48, color: "#1677ff" }} />
          <Text style={{ display: "block", marginTop: 16 }}>{t("dragOrClickToUpload")}</Text>
        </div>
      </Flex>
    </DrawerDirection>
  );
}
