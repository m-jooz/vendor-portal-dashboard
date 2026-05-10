import {
  Modal,
  Table,
  Tag,
  Button,
  Space,
  Descriptions,
  Empty,
  Divider,
  Typography,
  Flex,
  Card,
} from "antd";
import { ColumnsType } from "antd/es/table";
import { useEffect } from "react";
import { DiscrepancyModalProps, DiscrepancyRow } from "./inventory.type";
import { useGet } from "@/hooks/axios/use-get";
import { usePost } from "@/hooks/axios/use-post";
import { WarningOutlined, UndoOutlined, CheckOutlined, DeleteOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function DiscrepancyModal({
  open,
  sku,
  itemName,
  onClose,
  refreshList,
  t,
}: DiscrepancyModalProps) {
  const {
    request: getDiscrepancies,
    data: rawData,
    loading,
  } = useGet(`/inventory/discrepancy/${sku}`, {
    autoRun: false,
  });

  const discrepancyData = rawData as { data: DiscrepancyRow[] } | undefined;

  const { request: actionRequest, loading: actionLoading } = usePost(
    "/inventory/discrepancy/action"
  );

  useEffect(() => {
    if (open && sku) {
      getDiscrepancies();
    }
  }, [open, sku, getDiscrepancies]);

  const handleAction = (type: string, action: string) => {
    if (!sku) return;

    actionRequest({
      sku,
      discrepancy_type: type,
      action,
    }).then(() => {
      getDiscrepancies();
      refreshList();
    });
  };

  const columns: ColumnsType<DiscrepancyRow> = [
    {
      title: t("type"),
      dataIndex: "type",
      key: "type",
      width: 130,
      render: (type: string) => {
        const config = {
          missing: { color: "orange", icon: <WarningOutlined />, label: t("missing") },
          damaged: { color: "red", icon: <DeleteOutlined />, label: t("damaged") },
          expired: { color: "purple", icon: <WarningOutlined />, label: t("expired") },
        } as const;

        const item = config[type as keyof typeof config];
        return (
          <Tag
            color={item?.color || "default"}
            icon={item?.icon}
            style={{ fontSize: 13, padding: "4px 8px" }}
          >
            {item?.label || type}
          </Tag>
        );
      },
    },
    {
      title: t("location"),
      dataIndex: "bin",
      key: "bin",
      width: 140,
      render: (bin: string) => (
        <Text code style={{ fontSize: 12 }}>
          {bin}
        </Text>
      ),
    },
    {
      title: t("quantity"),
      dataIndex: "qty",
      key: "qty",
      width: 100,
      align: "center",
      render: (qty: number) => (
        <Text strong style={{ fontSize: 16, color: "#f5222d" }}>
          {qty}
        </Text>
      ),
    },
    {
      title: t("date"),
      dataIndex: "created_at",
      key: "created_at",
      width: 160,
      render: (date: string) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {new Date(date).toLocaleDateString()}
        </Text>
      ),
    },
    {
      title: t("actions"),
      key: "actions",
      fixed: "right",
      width: 320,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            type="primary"
            ghost
            icon={<UndoOutlined />}
            loading={actionLoading}
            onClick={() => handleAction(record.type, "return")}
          >
            {t("return")}
          </Button>
          <Button
            size="small"
            type="primary"
            icon={<CheckOutlined />}
            loading={actionLoading}
            onClick={() => handleAction(record.type, "approve_usage")}
          >
            {t("approveUsage")}
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            loading={actionLoading}
            onClick={() => handleAction(record.type, "destroy")}
          >
            {t("destroy")}
          </Button>
        </Space>
      ),
    },
  ];

  const data = discrepancyData?.data || [];

  const breakdown = {
    missing: data.filter((d) => d.type === "missing").reduce((s, d) => s + d.qty, 0),
    damaged: data.filter((d) => d.type === "damaged").reduce((s, d) => s + d.qty, 0),
    expired: data.filter((d) => d.type === "expired").reduce((s, d) => s + d.qty, 0),
  };

  return (
    <Modal title={null} open={open} onCancel={onClose} width={950} footer={null} destroyOnClose>
      {/* Custom Header */}
      <div style={{ marginBottom: 24 }}>
        <Space direction="vertical" size={4} style={{ display: "flex" }}>
          <Title level={4} style={{ margin: 0 }}>
            <WarningOutlined style={{ color: "#f5222d", marginRight: 8 }} />
            {t("discrepancyDetails")}
          </Title>
          <Text type="secondary">
            {sku} — {itemName}
          </Text>
        </Space>
      </div>

      <Divider style={{ margin: "0 0 16px 0" }} />

      {/* Breakdown Cards */}
      <Flex gap={16} style={{ marginBottom: 24 }}>
        {[
          {
            key: "missing",
            label: t("missing"),
            value: breakdown.missing,
            color: "#fa8c16",
            bg: "#fff7e6",
          },
          {
            key: "damaged",
            label: t("damaged"),
            value: breakdown.damaged,
            color: "#f5222d",
            bg: "#fff1f0",
          },
          {
            key: "expired",
            label: t("expired"),
            value: breakdown.expired,
            color: "#722ed1",
            bg: "#f9f0ff",
          },
        ].map((item) => (
          <Card
            key={item.key}
            size="small"
            bordered={false}
            style={{
              flex: 1,
              background: item.bg,
              textAlign: "center",
            }}
          >
            <Text type="secondary" style={{ fontSize: 13 }}>
              {item.label}
            </Text>
            <div style={{ fontSize: 28, fontWeight: 700, color: item.color }}>{item.value}</div>
          </Card>
        ))}
      </Flex>

      {/* Data Table */}
      {data.length > 0 ? (
        <Table
          rowKey={(r, i) => `${r.type}-${i}`}
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={false}
          size="small"
          scroll={{ x: "max-content" }}
          bordered
        />
      ) : (
        <Empty description={t("noDiscrepancyData")} style={{ padding: 40 }} />
      )}
    </Modal>
  );
}
