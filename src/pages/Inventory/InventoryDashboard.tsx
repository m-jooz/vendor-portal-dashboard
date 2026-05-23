import { Fragment, useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, Col, Divider, Flex, Row, Select, Statistic, Table, Typography } from "antd";
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  DatabaseOutlined,
  LockOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useGet } from "@/hooks/axios/use-get";
import Filter from "@/components/input/Filter";
import type { InventoryResponse, InventoryRow, InventoryState } from "./inventory.type";
import { inventoryColumns } from "./inventory.columns";

const { Title } = Typography;

const initialState: InventoryState = {
  search: "",
  stockStatus: "all",
};

const STAT_CONFIG = [
  {
    key: "totalItems",
    titleKey: "totalItems",
    icon: <AppstoreOutlined />,
    color: "#1677ff",
    bg: "#e6f4ff",
    getValue: (_rows: InventoryRow[], total: number) => total,
  },
  {
    key: "onHand",
    titleKey: "onHand",
    icon: <DatabaseOutlined />,
    color: "#52c41a",
    bg: "#f6ffed",
    getValue: (rows: InventoryRow[]) =>
      rows.reduce((s, r) => s + Number(r.inventoryFulfillment?.quantity_on_hand ?? 0), 0),
  },
  {
    key: "reserved",
    titleKey: "reserved",
    icon: <LockOutlined />,
    color: "#fa8c16",
    bg: "#fff7e6",
    getValue: (rows: InventoryRow[]) =>
      rows.reduce((s, r) => s + Number(r.inventoryFulfillment?.quantity_reserved ?? 0), 0),
  },
  {
    key: "available",
    titleKey: "available",
    icon: <CheckCircleOutlined />,
    color: "#13c2c2",
    bg: "#e6fffb",
    getValue: (rows: InventoryRow[]) =>
      rows.reduce((s, r) => s + Number(r.inventoryFulfillment?.quantity_available ?? 0), 0),
  },
] as const;

export default function InventoryDashboard() {
  const { t } = useTranslation();

  const [states, changeStates] = useReducer(
    (currentVal: InventoryState, newVal: Partial<InventoryState>) => ({
      ...currentVal,
      ...newVal,
    }),
    initialState
  );

  const {
    request: getInventory,
    data: rawData,
    loading,
    lastParams,
  } = useGet<InventoryResponse>("/inventory/inventory-data", { autoRun: true });

  const inventoryResponse = rawData as InventoryResponse | null;
  const allRows: InventoryRow[] = inventoryResponse?.data ?? [];
  const inventoryMeta = inventoryResponse?.meta ?? { total: 0 };

  useEffect(() => {
    const filters: Record<string, unknown> = {};
    if (states.search) filters.search = states.search;
    getInventory(filters);
  }, [states.search]);

  // ─── Client-side stock status filter ────────────────────
  const filteredRows =
    states.stockStatus === "all"
      ? allRows
      : allRows.filter((r) => {
          const qty = Number(r.inventoryFulfillment?.quantity_available ?? 0);
          if (states.stockStatus === "in_stock") return qty >= 10;
          if (states.stockStatus === "low_stock") return qty > 0 && qty < 10;
          if (states.stockStatus === "out_of_stock") return qty === 0;
          return true;
        });

  return (
    <Fragment>
      {/* ─── Header ─────────────────────────────────────── */}
      <Flex justify="space-between" align="flex-end">
        <Title level={4} style={{ margin: 0 }}>
          {t("inventoryDashboard")}
        </Title>
        <Button icon={<ReloadOutlined />} onClick={() => getInventory()} loading={loading}>
          {t("refresh")}
        </Button>
      </Flex>

      <Divider style={{ margin: "12px 0" }} />

      {/* ─── Stats Cards ────────────────────────────────── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {STAT_CONFIG.map((stat) => (
          <Col xs={12} sm={12} md={6} key={stat.key}>
            <Card
              variant="borderless"
              style={{
                background: stat.bg,
                borderRadius: 12,
                borderTop: `3px solid ${stat.color}`,
              }}
              styles={{ body: { padding: "16px 20px" } }}
            >
              <Flex align="center" gap={14}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: stat.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 20,
                    flexShrink: 0,
                  }}
                >
                  {stat.icon}
                </div>
                <Statistic
                  title={t(stat.titleKey)}
                  value={stat.getValue(allRows, inventoryMeta.total)}
                  valueStyle={{ color: stat.color, fontSize: 22, fontWeight: 700 }}
                />
              </Flex>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ─── Filters ────────────────────────────────────── */}
      <Row gutter={[12, 12]} align="middle" style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={7} lg={6}>
          <Filter
            fetch={(params) => changeStates({ search: params.search })}
            placeholder={t("searchByName")}
          />
        </Col>
        <Col xs={24} sm={12} md={6} lg={5}>
          <Select
            style={{ width: "100%" }}
            value={states.stockStatus}
            onChange={(val) => changeStates({ stockStatus: val })}
            options={[
              { value: "all", label: t("allStock") },
              { value: "in_stock", label: t("inStock") },
              { value: "low_stock", label: t("lowStock") },
              { value: "out_of_stock", label: t("outOfStock") },
            ]}
          />
        </Col>
      </Row>

      {/* ─── Table ──────────────────────────────────────── */}
      <Table<InventoryRow>
        rowKey="id"
        columns={inventoryColumns({ t })}
        dataSource={filteredRows}
        loading={loading}
        pagination={{
          total: filteredRows.length,
          current: Number(lastParams?.page) || 1,
          pageSize: Number(lastParams?.limit) || 10,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} ${t("of")} ${total} ${t("items")}`,
          onChange: (page, pageSize) => {
            getInventory({ page, limit: pageSize });
          },
        }}
        scroll={{ x: "max-content" }}
        bordered
        size="middle"
      />
    </Fragment>
  );
}
