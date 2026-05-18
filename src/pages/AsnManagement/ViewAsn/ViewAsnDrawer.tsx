import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Badge,
  Button,
  Collapse,
  Descriptions,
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
import { CheckCircleOutlined, PrinterOutlined } from "@ant-design/icons";
import { handlePrintClick } from "@/function/printOnclick";
import { AllBoxesBarcodesSheet, BoxLabel } from "../BoxLabel";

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

const itemColumns: ColumnsType<AsnFmItem> = [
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
    width: 80,
  },


];

type Props = {
  open: boolean;
  asnId: string;
  onClose: () => void;
};

function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export default function ViewAsnDrawer({ open, asnId, onClose }: Props) {
  const { t } = useTranslation();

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
  };

  const handlePrintAllBoxesBarcodes = () => {
    if (!asn) return;
    const html = AllBoxesBarcodesSheet({
      asnRef: asn.asn_number,
      boxes: (asn.asnFmBoxes ?? []).map((b) => ({
        boxName: b.boxName,
        boxBarcode: b.barcode,
      })),
    });
    handlePrintClick(html);
  };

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
        columns={itemColumns}
        dataSource={box.asnFmItems}
        pagination={false}
        scroll={{ x: "max-content" }}
        bordered
      />
    ),
  }));

  return (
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
                {t("boxes")}{" "}
                <Badge count={asn.asnFmBoxes.length} color="blue" showZero />
              </Title>
              <Button
                size="small"
                icon={<PrinterOutlined />}
                onClick={handlePrintAllBoxesBarcodes}
              >
                {t("print")} {t("boxes")}
              </Button>
            </Space>
            <div style={{ height: 12 }} />
            <Collapse items={boxPanels} defaultActiveKey={asn.asnFmBoxes[0]?.id || ''} />
          </div>
        </Space>
      ) : null}
    </DrawerDirection>
  );
}
