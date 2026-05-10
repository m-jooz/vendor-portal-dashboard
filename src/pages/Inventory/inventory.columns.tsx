import { Button, Space, Tag, Tooltip, Typography } from "antd";
import { ColumnsType } from "antd/es/table";
import { EyeOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { InventoryColumnsProps, InventoryRow } from "./inventory.type";
const { Text } = Typography;

export const inventoryColumns = ({
  onViewDiscrepancy,
  viewMode,
  t,
}: InventoryColumnsProps): ColumnsType<InventoryRow> => {
  const baseColumns: ColumnsType<InventoryRow> = [
    {
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
      fixed: "left",
      width: 160,
      render: (sku: string) => (
        <Tag color="blue" style={{ fontFamily: "monospace", fontSize: 13 }}>
          {sku}
        </Tag>
      ),
    },
    {
      title: t("itemName"),
      dataIndex: "item_name",
      key: "item_name",
      width: 220,
      ellipsis: {
        showTitle: true,
      },
      render: (text: string) => (
        <Tooltip title={text}>
          <span style={{ fontWeight: 500 }}>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: t("location"),
      dataIndex: "bin",
      key: "bin",
      width: 140,
      align: "center",
      render: (bin: string) => (
        <Tag color="geekblue" style={{ fontFamily: "monospace" }}>
          {bin}
        </Tag>
      ),
    },
    {
      title: t("category"),
      dataIndex: "category",
      key: "category",
      width: 130,
      filters: [
        { text: "Clothing", value: "Clothing" },
        { text: "Electronics", value: "Electronics" },
        { text: "Food", value: "Food" },
      ],
      onFilter: (value, record) => record.category === value,
    },
    {
      title: t("subCategory"),
      dataIndex: "sub_category",
      key: "sub_category",
      width: 130,
    },
  ];

  const availableColumns: ColumnsType<InventoryRow> = [
    ...baseColumns,
    {
      title: t("availableQTY"),
      dataIndex: "available_QTY",
      key: "available_QTY",
      width: 150,
      align: "center",
      render: (qty: number) => {
        let color = "success";
        let icon = <CheckCircleOutlined />;

        if (qty === 0) {
          color = "error";
        } else if (qty < 10) {
          color = "warning";
        }

        return (
          <Tooltip title={qty < 10 ? t("lowStockWarning") : ""}>
            <Tag
              color={color}
              style={{ fontSize: 14, padding: "4px 12px", fontWeight: 600 }}
              icon={icon}
            >
              {qty}
            </Tag>
          </Tooltip>
        );
      },
      sorter: (a, b) => a.available_QTY - b.available_QTY,
    },
    {
      title: t("inTransitQTY"),
      dataIndex: "intransit_QTY",
      key: "intransit_QTY",
      width: 150,
      align: "center",
      render: (qty: number) =>
        qty > 0 ? (
          <Tooltip title={t("itemsInTransitDesc")}>
            <Tag color="cyan" style={{ fontSize: 13 }}>
              {qty}
            </Tag>
          </Tooltip>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: t("reserved"),
      dataIndex: "reserved",
      key: "reserved",
      width: 130,
      align: "center",
      render: (qty: number) =>
        qty > 0 ? (
          <Tag color="gold" style={{ fontSize: 13 }}>
            {qty}
          </Tag>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
  ];

  const problematicColumns: ColumnsType<InventoryRow> = [
    ...baseColumns,
    {
      title: t("discrepancy"),
      dataIndex: "discrepancy",
      key: "discrepancy",
      width: 160,
      align: "center",
      render: (qty: number, record) => (
        <Tooltip title={t("clickToViewDetails")}>
          <Button
            type="primary"
            danger
            size="small"
            icon={<EyeOutlined />}
            onClick={() => onViewDiscrepancy(record)}
            style={{ fontWeight: 600 }}
          >
            {qty}
          </Button>
        </Tooltip>
      ),
      sorter: (a, b) => a.discrepancy - b.discrepancy,
    },
    {
      title: t("reserved"),
      dataIndex: "reserved",
      key: "reserved",
      width: 130,
      align: "center",
      render: (qty: number) =>
        qty > 0 ? <Tag color="gold">{qty}</Tag> : <Text type="secondary">—</Text>,
    },
  ];

  return viewMode === "available" ? availableColumns : problematicColumns;
};
