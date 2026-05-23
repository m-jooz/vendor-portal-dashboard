import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Badge,
  Button,
  Collapse,
  Descriptions,
  Modal,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import DrawerDirection from "@/components/drawer/DrawerDirection";
import { useGet } from "@/hooks/axios/use-get";
import { axiosInstance } from "@/configs/axios";
import type { AsnDetail, AsnDetailResponse, AsnFmBox, AsnFmItem } from "../asn.management.type";
import {
  CheckCircleOutlined,
  EyeOutlined,
  PrinterOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { handlePrintClick } from "@/function/printOnclick";
import { BoxLabel } from "../BoxLabel";

const { Title, Text } = Typography;

const statusColors: Record<string, string> = {
  created: "blue",
  pending_labeling: "orange",
  labeled: "geekblue",
  PARTLY_RECEIVED: "cyan",
  RECEIVED: "green",
  REJECTED: "red",
  PENDING: "orange",
};

type DiscrepancyEntry = AsnFmItem["discrepancy"][number];

type Props = {
  open: boolean;
  asnId: string;
  onClose: () => void;
  onPrinted?: () => void;
};

function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

const discrepancyColumns: ColumnsType<DiscrepancyEntry> = [
  {
    title: "Type",
    dataIndex: "type",
    key: "type",
    width: 110,
    render: (v: string) => <Tag color="error">{v}</Tag>,
  },
  {
    title: "Qty",
    dataIndex: "quantity",
    key: "quantity",
    align: "center",
    width: 70,
    render: (v: string) => <Text strong>{v}</Text>,
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    width: 110,
    render: (v: string) => <Tag>{v}</Tag>,
  },
  {
    title: "Comment",
    dataIndex: "comment",
    key: "comment",
    render: (v: string) => v || <Text type="secondary">—</Text>,
  },
  {
    title: "Created At",
    dataIndex: "created_at",
    key: "created_at",
    width: 155,
    render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
  },
];

export default function ViewAsnDrawer({ open, asnId, onClose, onPrinted }: Props) {
  const { t } = useTranslation();
  const [discrepancyItem, setDiscrepancyItem] = useState<AsnFmItem | null>(null);

  const { request: fetchAsn, data: rawData, loading } = useGet<AsnDetailResponse>("/asn");

  useEffect(() => {
    if (open && asnId) {
      fetchAsn({ id: asnId });
    }
  }, [open, asnId]);

  const asn: AsnDetail | undefined = (rawData as any)?.data ?? undefined;

  const handlePrintBoxLabel = async (box: AsnFmBox) => {
    if (!asn) return;

    const skuCount = box.asnFmItems?.length ?? 0;
    const skuQty = (box.asnFmItems ?? []).reduce((sum, item) => sum + toNumber(item.quantity), 0);

    const html = BoxLabel({
      asnRef: asn.asn_number,
      boxName: box.boxName,
      boxBarcode: box.barcode,
      skuCount,
      skuQty,
    });

    handlePrintClick(html);

    await axiosInstance.patch(`/asn/boxes/${box.id}/label`);
    fetchAsn({ id: asnId });
    onPrinted?.();
  };

  const buildItemColumns = (
    onViewDiscrepancy: (item: AsnFmItem) => void
  ): ColumnsType<AsnFmItem> => [
    {
      title: "Barcode",
      dataIndex: "barcode",
      key: "barcode",
      width: 140,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Category",
      key: "category",
      render: (_, r) => r.category?.name ?? "-",
      width: 130,
    },
    {
      title: "Sub Category",
      key: "subCategory",
      render: (_, r) => r.subCategory?.name ?? "-",
      width: 130,
    },
    {
      title: "Qty",
      dataIndex: "quantity",
      key: "quantity",
      align: "center",
      width: 70,
    },
    {
      title: t("receivedQty"),
      dataIndex: "received_quantity",
      key: "received_quantity",
      align: "center",
      width: 100,
      render: (v: string) => v ?? "—",
    },
    {
      title: t("discrepancyQty"),
      dataIndex: "discrepancy_quantity",
      key: "discrepancy_quantity",
      align: "center",
      width: 120,
      render: (v: string) => {
        const qty = toNumber(v);
        return qty > 0 ? (
          <Tag color="error" style={{ fontWeight: 600 }}>
            {qty}
          </Tag>
        ) : (
          <Text type="secondary">—</Text>
        );
      },
    },
    {
      title: "",
      key: "discrepancy_action",
      width: 90,
      align: "center",
      render: (_, item) =>
        (item.discrepancy?.length ?? 0) > 0 ? (
          <Button
            size="small"
            danger
            icon={<EyeOutlined />}
            onClick={() => onViewDiscrepancy(item)}
          >
            {t("view")}
          </Button>
        ) : null,
    },
  ];

  const boxHasDiscrepancy = (box: AsnFmBox) =>
    box.asnFmItems.some((item) => (item.discrepancy?.length ?? 0) > 0);

  const boxPanels = (asn?.asnFmBoxes ?? []).map((box: AsnFmBox) => ({
    key: box.id,
    label: (
      <Space>
        <Text strong>{box.boxName}</Text>
        <Text strong>{box.barcode}</Text>
        <Tag color={statusColors[box.status] ?? "default"}>{box.status}</Tag>
        <Text type="secondary">
          {box.asnFmItems.length} {t("items")}
        </Text>
        {boxHasDiscrepancy(box) && (
          <Tag color="error" icon={<WarningOutlined />}>
            {t("discrepancy")}
          </Tag>
        )}
        <Space size={4}>
          <Button
            size="small"
            type="text"
            aria-label={t("print")}
            icon={
              <PrinterOutlined
                style={{ color: Number(box.labelPrintedCount) > 0 ? undefined : "red" }}
              />
            }
            onClick={(e) => {
              e.stopPropagation();
              handlePrintBoxLabel(box);
            }}
          />
          {Number(box.labelPrintedCount) > 0 && (
            <>
              <CheckCircleOutlined style={{ color: "green" }} />
              <Text>{box.labelPrintedCount}</Text>
            </>
          )}
        </Space>
      </Space>
    ),
    children: (
      <Table<AsnFmItem>
        rowKey="id"
        size="small"
        columns={buildItemColumns(setDiscrepancyItem)}
        dataSource={box.asnFmItems}
        pagination={false}
        scroll={{ x: "max-content" }}
        bordered
      />
    ),
  }));

  return (
    <>
      <DrawerDirection
        title={
          asn ? (
            <Space>
              <span>{asn.asn_number}</span>
              <Tag color={statusColors[asn.status] ?? "default"}>{asn.status}</Tag>
            </Space>
          ) : (
            t("viewAsn")
          )
        }
        open={open}
        onClose={onClose}
        width={900}
      >
        {loading ? (
          <Skeleton active paragraph={{ rows: 8 }} />
        ) : asn ? (
          <Space direction="vertical" size={24} style={{ width: "100%" }}>
            {/* ─── Summary ─────────────────────────────────── */}
            <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
              <Descriptions.Item label={t("asnNumber")}>
                <Text strong>{asn.asn_number}</Text>
              </Descriptions.Item>
              <Descriptions.Item label={t("supplier")}>
                {asn.supplier?.name ?? "-"}
              </Descriptions.Item>
              <Descriptions.Item label={t("status")}>
                <Tag color={statusColors[asn.status] ?? "default"}>{asn.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label={t("boxQuantity")}>{asn.box_qty}</Descriptions.Item>
              <Descriptions.Item label={t("skuCount")}>{asn.sku_count}</Descriptions.Item>
              <Descriptions.Item label={t("skuQuantity")}>{asn.sku_qty}</Descriptions.Item>
              <Descriptions.Item label={t("manifestPrintedCount")}>
                {asn.manifest_printed_count}
              </Descriptions.Item>
              <Descriptions.Item label={t("createdAt")}>
                {dayjs(asn.created_at).format("YYYY-MM-DD HH:mm")}
              </Descriptions.Item>
              <Descriptions.Item label={t("inTransitDate")}>
                {asn.in_transit_at ? dayjs(asn.in_transit_at).format("YYYY-MM-DD HH:mm") : "-"}
              </Descriptions.Item>
            </Descriptions>

            {/* ─── Boxes ───────────────────────────────────── */}
            <div>
              <Space align="center" style={{ width: "100%", justifyContent: "space-between" }}>
                <Title level={5} style={{ margin: 0 }}>
                  {t("boxes")} <Badge count={asn.asnFmBoxes.length} color="blue" showZero />
                </Title>
              </Space>
              <div style={{ height: 12 }} />
              <Collapse items={boxPanels} defaultActiveKey={asn.asnFmBoxes[0]?.id || ""} />
            </div>
          </Space>
        ) : null}
      </DrawerDirection>

      {/* ─── Discrepancy Modal ───────────────────────────────── */}
      <Modal
        title={
          <Space>
            <WarningOutlined style={{ color: "#ff4d4f" }} />
            <span>
              {t("discrepancyDetails")} — {discrepancyItem?.name}
            </span>
          </Space>
        }
        open={!!discrepancyItem}
        onCancel={() => setDiscrepancyItem(null)}
        footer={null}
        width={700}
        destroyOnClose
      >
        <Table<DiscrepancyEntry>
          rowKey="id"
          size="small"
          columns={discrepancyColumns}
          dataSource={discrepancyItem?.discrepancy ?? []}
          pagination={false}
          bordered
          scroll={{ x: "max-content" }}
          locale={{ emptyText: t("noDiscrepancyData") }}
        />
      </Modal>
    </>
  );
}
