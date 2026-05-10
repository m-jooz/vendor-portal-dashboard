import {
  Badge,
  Button,
  Card,
  Divider,
  Empty,
  Flex,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import React, { Fragment, useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";
import { MainComponentType, InventoryRow } from "./inventory.type";
import { inventoryColumns } from "./inventory.columns";
import { useGet } from "@/hooks/axios/use-get";
import DiscrepancyModal from "./DiscrepancyModal";
import Filter from "@/components/input/Filter";
import {
  DatabaseOutlined,
  WarningOutlined,
  ShoppingCartOutlined,
  AlertOutlined,
  ReloadOutlined,
  InboxOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const initialState: MainComponentType = {
  viewMode: "available",
  showDiscrepancyModal: false,
  selectedSKU: null,
  selectedItemName: "",
};

export default function InventoryDashboard() {
  const { t } = useTranslation();

  const [states, changeStatus] = useReducer(
    (currentVal: MainComponentType, newVal: Partial<MainComponentType>): MainComponentType => ({
      ...currentVal,
      ...newVal,
    }),
    initialState
  );

  const {
    request: getInventory,
    data: rawData,
    loading: inventoryLoading,
    lastParams: inventoryLastParams,
  } = useGet("/vendor/inventory", {
    autoRun: true,
  });

  const inventoryData = rawData as
    | {
        data: InventoryRow[];
        meta: { total: number; page: number; limit: number };
      }
    | undefined;

  const handleViewDiscrepancy = (record: InventoryRow) => {
    changeStatus({
      showDiscrepancyModal: true,
      selectedSKU: record.sku,
      selectedItemName: record.item_name,
    });
  };

  // ─── Calculate Stats from Data ────────────────────────────
  const data = inventoryData?.data || [];

  const stats = {
    total_stock: data.reduce((s, i) => s + i.available_QTY + i.reserved + i.discrepancy, 0),
    total_reserved: data.reduce((s, i) => s + i.reserved, 0),
    low_quantity: data.filter((i) => i.available_QTY < 10).length,
    total_discrepancies: data.reduce((s, i) => s + i.discrepancy, 0),
  };

  const statConfig = [
    {
      key: "total_stock",
      title: t("totalStock"),
      value: stats.total_stock,
      icon: <DatabaseOutlined />,
      color: "#1677ff",
      bg: "#e6f4ff",
    },
    {
      key: "total_reserved",
      title: t("totalReserved"),
      value: stats.total_reserved,
      icon: <ShoppingCartOutlined />,
      color: "#fa8c16",
      bg: "#fff7e6",
    },
    {
      key: "low_quantity",
      title: t("lowQuantityItems"),
      value: stats.low_quantity,
      icon: <AlertOutlined />,
      color: "#f5222d",
      bg: "#fff1f0",
    },
    {
      key: "total_discrepancies",
      title: t("totalDiscrepancies"),
      value: stats.total_discrepancies,
      icon: <WarningOutlined />,
      color: "#722ed1",
      bg: "#f9f0ff",
    },
  ];

  return (
    <Fragment>
      {/* ─── Header ─────────────────────────────────────────── */}
      <Flex justify="space-between" align="center">
        <Space direction="vertical" size={0}>
          <Title level={3} style={{ margin: 0 }}>
            {t("inventoryDashboard")}
          </Title>
          <Text type="secondary">{t("manageYourInventory")}</Text>
        </Space>

        <Button icon={<ReloadOutlined />} onClick={() => getInventory()} loading={inventoryLoading}>
          {t("refresh")}
        </Button>
      </Flex>

      <Divider />

      {/* ─── Stats Cards ────────────────────────────────────── */}
      <Flex gap={16} wrap="wrap" style={{ marginBottom: 24 }}>
        {statConfig.map((stat) => (
          <Card
            key={stat.key}
            bordered={false}
            style={{
              width: 240,
              background: stat.bg,
              borderRadius: 12,
            }}
            bodyStyle={{ padding: 20 }}
          >
            <Flex align="center" gap={12}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: stat.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: 20,
                }}
              >
                {stat.icon}
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {stat.title}
                </Text>
                <div style={{ fontSize: 24, fontWeight: 700, color: stat.color }}>{stat.value}</div>
              </div>
            </Flex>
          </Card>
        ))}
      </Flex>

      {/* ─── Main Content Card ──────────────────────────────── */}
      <Card
        title={
          <Flex justify="space-between" align="center">
            <Space>
              <Badge
                count={inventoryData?.meta?.total || 0}
                showZero
                color="#1677ff"
                style={{ marginRight: 8 }}
              />
              <Text strong>{t("inventoryItems")}</Text>
            </Space>

            <Space>
              <Filter fetch={getInventory} placeholder={t("searchBySKU")} />
              <Filter fetch={getInventory} placeholder={t("searchByName")} />
            </Space>
          </Flex>
        }
        extra={
          <Segmented
            value={states.viewMode}
            onChange={(value) => changeStatus({ viewMode: value as "available" | "problematic" })}
            options={[
              {
                label: (
                  <Tooltip title={t("availableStockDesc")}>
                    <Space>
                      <DatabaseOutlined />
                      {t("available")}
                    </Space>
                  </Tooltip>
                ),
                value: "available",
              },
              {
                label: (
                  <Tooltip title={t("problematicStockDesc")}>
                    <Space>
                      <WarningOutlined />
                      {t("problematic")}
                    </Space>
                  </Tooltip>
                ),
                value: "problematic",
              },
            ]}
          />
        }
        bodyStyle={{ padding: 0 }}
      >
        {data.length === 0 && !inventoryLoading ? (
          <Empty
            image={<InboxOutlined style={{ fontSize: 64, color: "#d9d9d9" }} />}
            description={
              <Space direction="vertical" size={4}>
                <Text strong>{t("noInventoryData")}</Text>
                <Text type="secondary">{t("inventoryWillAppearAfterPutaway")}</Text>
              </Space>
            }
            style={{ padding: 60 }}
          />
        ) : (
          <Table<InventoryRow>
            rowKey="id"
            columns={inventoryColumns({
              onViewDiscrepancy: handleViewDiscrepancy,
              viewMode: states.viewMode,
              t,
            })}
            dataSource={data}
            loading={inventoryLoading}
            pagination={{
              total: inventoryData?.meta?.total || 0,
              current: Number(inventoryLastParams?.page) || 1,
              pageSize: Number(inventoryLastParams?.limit) || 10,
              showSizeChanger: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} ${t("of")} ${total} ${t("items")}`,
              onChange: (page, pageSize) => {
                getInventory({
                  page,
                  limit: pageSize,
                  view_mode: states.viewMode,
                });
              },
            }}
            scroll={{ x: "max-content" }}
            size="middle"
          />
        )}
      </Card>

      {/* ─── Discrepancy Modal ──────────────────────────────── */}
      {states.showDiscrepancyModal && (
        <DiscrepancyModal
          open={states.showDiscrepancyModal}
          sku={states.selectedSKU}
          itemName={states.selectedItemName}
          onClose={() =>
            changeStatus({
              showDiscrepancyModal: false,
              selectedSKU: null,
              selectedItemName: "",
            })
          }
          refreshList={() => getInventory()}
          t={t}
        />
      )}
    </Fragment>
  );
}
