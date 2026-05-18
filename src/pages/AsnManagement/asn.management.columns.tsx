import { ColumnsType } from "antd/es/table";
import { TFunction } from "i18next"; // ✅ إصلاح الاستيراد
import { ArrowUpOutlined, EyeOutlined, PrinterOutlined } from "@ant-design/icons";
import { Button, Col, Row, Tag, Tooltip } from "antd";
import { AsnManagementRow } from "./asn.management.type";
import dayjs from "dayjs";

interface AsnManagementColumnsProps {
  onView: (record: AsnManagementRow) => void;
  onPrintManifest: (record: AsnManagementRow) => void;
  onShipAsn: (record: AsnManagementRow) => void;
  t: TFunction;
}

const statusColors: Record<string, string> = {
  pending: "orange",
  in_transit: "blue",
  partly_received: "cyan",
  rejected: "red",
};

export const AsnManagementColumns = ({
  onView,
  onPrintManifest,
  onShipAsn,
  t,
}: AsnManagementColumnsProps): ColumnsType<AsnManagementRow> => [
    {
      title: t("asnNumber"),
      dataIndex: "asn_number",
      key: "asn_number",
      fixed: "left",
      width: 150,
      render: (asn_number: string) => <strong>{asn_number}</strong>,
    },

    {
      title: t("boxQuantity"),
      dataIndex: "box_qty",
      key: "box_q ty",
      width: 120,
      align: "center",
      render: (qty: number) => qty || 0,
    },
    {
      title: t("skuQuantity"),
      dataIndex: "sku_qty",
      key: "sku_qty",
      width: 120,
      align: "center",
      render: (qty: number) => qty || 0,
    },
    {
      title: t("skuCount"),
      dataIndex: "sku_count",
      key: "sku_count",
      width: 100,
      align: "center",
      render: (count: number) => count || 0,
    },
    {
      title: t("status"),
      dataIndex: "status",
      key: "status",
      width: 140,
      align: "center",
      render: (status: string) => (
        <Tag color={statusColors[status] || "default"}>{t(status) || status}</Tag>
      ),
    },
    {
      title: t("inTransitDate"),
      dataIndex: "in_transit_date",
      key: "in_transit_date",
      width: 170,
      render: (value: string | null) => (value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "-"),
    },
    {
      title: t("receivedDate"),
      dataIndex: "received_date",
      key: "received_date",
      width: 170,
      render: (value: string | null) => (value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "-"),
    },
    {
      title: t("actions"),
      key: "actions",
      fixed: "right",
      width: 180,
      align: "center",
      render: (_, record) => (
        <Row justify="center" gutter={[8, 8]}>
          <Col>
            <Tooltip title={t("view")}>
              <Button
                type="primary"
                ghost
                size="small"
                onClick={() => onView(record)}
                icon={<EyeOutlined />}
              />
            </Tooltip>
          </Col>
          <Col>
            <Tooltip title={t("printManifest")}>
              <Button
                type="default"
                size="small"
                onClick={() => onPrintManifest(record)}
                icon={<PrinterOutlined />}
              />
            </Tooltip>
          </Col>
          {record.status === "pending_ship" && (
            <Col>
              <Tooltip title={t("shipAsn")}>
                <Button
                  type="primary"
                  size="small"
                  onClick={() => onShipAsn(record)}
                  icon={<ArrowUpOutlined />}
                />
              </Tooltip>
            </Col>
          )}
        </Row>
      ),
    },
  ];
