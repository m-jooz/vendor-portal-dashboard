import type { ColumnsType } from "antd/es/table";
import { Space, Tag, Tooltip, Typography } from "antd";
import { CalendarOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { InventoryColumnsProps, InventoryRow } from "./inventory.type";

const { Text } = Typography;

const FEATURE_COLORS = ["blue", "purple", "cyan", "magenta", "volcano", "orange"] as const;

export const inventoryColumns = ({ t }: InventoryColumnsProps): ColumnsType<InventoryRow> => [
  {
    title: t("skuNumber"),
    dataIndex: "sku_number",
    key: "sku_number",
    fixed: "left",
    width: 155,
    render: (val: string) => (
      <Tag color="blue" style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 600 }}>
        {val}
      </Tag>
    ),
  },
  {
    title: t("barcode"),
    dataIndex: "barcode",
    key: "barcode",
    width: 145,
    render: (val: string) => (
      <Text style={{ fontFamily: "monospace", color: "#595959" }}>{val}</Text>
    ),
  },
  {
    title: t("name"),
    dataIndex: "name",
    key: "name",
    width: 200,
    ellipsis: { showTitle: true },
    render: (val: string) => (
      <Tooltip title={val}>
        <Text strong>{val}</Text>
      </Tooltip>
    ),
  },
  {
    title: t("extraFeatures"),
    dataIndex: "extra_feature",
    key: "extra_feature",
    render: (features: Record<string, string>) => (
      <Space size={4} wrap>
        {Object.entries(features ?? {}).map(([key, value], i) => (
          <Tag key={key} color={FEATURE_COLORS[i % FEATURE_COLORS.length] ?? "blue"}>
            <Text style={{ color: "inherit", fontSize: 12 }}>
              {key}: <strong>{value}</strong>
            </Text>
          </Tag>
        ))}
      </Space>
    ),
  },
  {
    title: t("onHand"),
    key: "quantity_on_hand",
    width: 110,
    align: "center",
    render: (_, r) => (
      <Text style={{ fontWeight: 600 }}>{r.inventoryFulfillment?.quantity_on_hand ?? "—"}</Text>
    ),
  },
  {
    title: t("reserved"),
    key: "quantity_reserved",
    width: 110,
    align: "center",
    render: (_, r) => {
      const qty = Number(r.inventoryFulfillment?.quantity_reserved ?? 0);
      return qty > 0 ? (
        <Tag color="gold" style={{ fontWeight: 600 }}>
          {qty}
        </Tag>
      ) : (
        <Text type="secondary">—</Text>
      );
    },
  },
  {
    title: t("available"),
    key: "quantity_available",
    width: 120,
    align: "center",
    sorter: (a, b) =>
      Number(a.inventoryFulfillment?.quantity_available ?? 0) -
      Number(b.inventoryFulfillment?.quantity_available ?? 0),
    render: (_, r) => {
      const qty = Number(r.inventoryFulfillment?.quantity_available ?? 0);
      let tagColor = "success";
      if (qty === 0) tagColor = "error";
      else if (qty < 10) tagColor = "warning";
      return (
        <Tag
          color={tagColor}
          style={{ fontWeight: 700, fontSize: 13, minWidth: 40, textAlign: "center" }}
        >
          {qty}
        </Tag>
      );
    },
  },
  {
    title: t("lastUpdated"),
    key: "last_update",
    width: 175,
    render: (_, r) => {
      const date = r.inventoryFulfillment?.last_update;
      return date ? (
        <Space size={4}>
          <CalendarOutlined style={{ color: "#8c8c8c" }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {dayjs(date).format("YYYY-MM-DD HH:mm")}
          </Text>
        </Space>
      ) : (
        <Text type="secondary">—</Text>
      );
    },
  },
];
