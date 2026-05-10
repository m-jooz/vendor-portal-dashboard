import {
  Avatar,
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Flex,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Typography,
} from "antd";
import React, { Fragment, useReducer } from "react";
import { useTranslation } from "react-i18next";
import { useGet } from "@/hooks/axios/use-get";
import { DashboardState, DashboardResponse, ActivityItem } from "./dashboard.type";
import {
  ShoppingCartOutlined,
  DollarOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
  RiseOutlined,
  FallOutlined,
  TruckOutlined,
  UndoOutlined,
  ExclamationCircleOutlined,
  CodeSandboxOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const initialState: DashboardState = {
  dateRange: "week",
  loading: false,
};

export default function VendorDashboard() {
  const { t } = useTranslation();

  const [states, changeStatus] = useReducer(
    (currentVal: DashboardState, newVal: Partial<DashboardState>): DashboardState => ({
      ...currentVal,
      ...newVal,
    }),
    initialState
  );

  const {
    request: getDashboard,
    data: rawData,
    loading,
  } = useGet("/vendor/dashboard", {
    autoRun: true,
  });

  const dashboardData = rawData as DashboardResponse["data"] | undefined;

  const handleRefresh = () => {
    getDashboard({ period: states.dateRange });
  };

  const handleDateRangeChange = (value: string) => {
    changeStatus({ dateRange: value as DashboardState["dateRange"] });
    getDashboard({ period: value });
  };

  // ─── KPI Configuration ────────────────────────────────────
  const kpiConfig = [
    {
      key: "total_orders",
      title: t("totalOrders"),
      value: dashboardData?.kpi?.total_orders || 0,
      prefix: <ShoppingCartOutlined />,
      color: "#1677ff",
      bg: "#e6f4ff",
      trend: 12,
    },
    {
      key: "pending_orders",
      title: t("pendingOrders"),
      value: dashboardData?.kpi?.pending_orders || 0,
      prefix: <ClockCircleOutlined />,
      color: "#fa8c16",
      bg: "#fff7e6",
      trend: -3,
    },
    {
      key: "completed_orders",
      title: t("completedOrders"),
      value: dashboardData?.kpi?.completed_orders || 0,
      prefix: <CheckCircleOutlined />,
      color: "#52c41a",
      bg: "#f6ffed",
      trend: 8,
    },
    {
      key: "total_revenue",
      title: t("totalRevenue"),
      value: dashboardData?.kpi?.total_revenue || 0,
      prefix: <DollarOutlined />,
      color: "#13c2c2",
      bg: "#e6fffb",
      trend: 15,
      suffix: "$",
    },
    {
      key: "total_products",
      title: t("totalProducts"),
      value: dashboardData?.kpi?.total_products || 0,
      prefix: <CodeSandboxOutlined />,
      color: "#722ed1",
      bg: "#f9f0ff",
      trend: 5,
    },
    {
      key: "low_stock",
      title: t("lowStockItems"),
      value: dashboardData?.kpi?.low_stock_items || 0,
      prefix: <WarningOutlined />,
      color: "#f5222d",
      bg: "#fff1f0",
      trend: -2,
    },
  ];

  // ─── Order Status Data ────────────────────────────────────
  const orderStatus = dashboardData?.order_status;

  // ─── Activity Icon Mapper ────────────────────────────────
  const getActivityIcon = (type: ActivityItem["type"]) => {
    const icons = {
      order: <ShoppingCartOutlined />,
      shipment: <TruckOutlined />,
      return: <UndoOutlined />,
      discrepancy: <ExclamationCircleOutlined />,
    };
    return icons[type];
  };

  const getActivityColor = (status: ActivityItem["status"]) => {
    const colors = {
      success: "green",
      warning: "orange",
      error: "red",
      info: "blue",
    };
    return colors[status];
  };

  return (
    <Fragment>
      {/* ─── Header ─────────────────────────────────────────── */}
      <Flex justify="space-between" align="center">
        <Space direction="vertical" size={0}>
          <Title level={3} style={{ margin: 0 }}>
            {t("vendorDashboard")}
          </Title>
          <Text type="secondary">
            {t("welcomeBack")} — {new Date().toLocaleDateString()}
          </Text>
        </Space>

        <Space>
          <Segmented
            value={states.dateRange}
            onChange={handleDateRangeChange}
            options={[
              { label: t("today"), value: "today" },
              { label: t("week"), value: "week" },
              { label: t("month"), value: "month" },
              { label: t("year"), value: "year" },
            ]}
          />
          <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={loading}>
            {t("refresh")}
          </Button>
        </Space>
      </Flex>

      {/* ─── KPI Cards (Ant Design Only) ──────────────────── */}
      <Row gutter={[16, 16]} style={{ marginTop: 24, marginBottom: 24 }}>
        {kpiConfig.map((kpi) => (
          <Col xs={24} sm={12} lg={8} xl={4} key={kpi.key}>
            <Card
              bordered={false}
              hoverable
              styles={{
                body: {
                  padding: 24,
                  background: kpi.bg,
                  borderRadius: 16,
                },
              }}
            >
              <Flex vertical gap={16}>
                <Flex justify="space-between" align="center">
                  <Avatar
                    shape="square"
                    size={56}
                    icon={kpi.prefix}
                    style={{
                      backgroundColor: kpi.color,
                      borderRadius: 12,
                    }}
                  />
                  {kpi.trend !== undefined && (
                    <Tag
                      icon={kpi.trend >= 0 ? <RiseOutlined /> : <FallOutlined />}
                      color={kpi.trend >= 0 ? "success" : "error"}
                      style={{ fontWeight: 600 }}
                    >
                      {Math.abs(kpi.trend)}%
                    </Tag>
                  )}
                </Flex>

                <Statistic
                  title={kpi.title}
                  value={kpi.value}
                  prefix={kpi.suffix}
                  valueStyle={{
                    color: kpi.color,
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                  style={{ margin: 0 }}
                />
              </Flex>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ─── Main Content ─────────────────────────────────── */}
      <Row gutter={[16, 16]}>
        {/* ─── Left: Charts & Tables ──────────────────────── */}
        <Col xs={24} lg={16}>
          {/* Order Status Overview */}
          <Card
            title={t("orderStatusOverview")}
            style={{ marginBottom: 16 }}
            extra={
              <Button type="link" href="/orders">
                {t("viewAll")}
              </Button>
            }
          >
            <Row gutter={[16, 16]}>
              {orderStatus &&
                Object.entries(orderStatus).map(([key, value]) => (
                  <Col span={12} md={8} key={key}>
                    <Card size="small">
                      <Statistic
                        title={t(key)}
                        value={value as number}
                        valueStyle={{
                          color:
                            key === "cancelled"
                              ? "#f5222d"
                              : key === "delivered"
                                ? "#52c41a"
                                : "#1677ff",
                        }}
                      />
                    </Card>
                  </Col>
                ))}
            </Row>
          </Card>

          {/* Top Products Table */}
          <Card
            title={t("topSellingProducts")}
            extra={
              <Button type="link" href="/products">
                {t("viewAll")}
              </Button>
            }
          >
            <Table
              size="small"
              pagination={false}
              dataSource={dashboardData?.top_products || []}
              columns={[
                {
                  title: t("productName"),
                  dataIndex: "name",
                  key: "name",
                  render: (name: string) => <Text strong>{name}</Text>,
                },
                {
                  title: t("sales"),
                  dataIndex: "sales",
                  key: "sales",
                  align: "right",
                  render: (sales: number) => (
                    <Tag color="blue" style={{ fontSize: 14 }}>
                      {sales.toLocaleString()}
                    </Tag>
                  ),
                },
              ]}
              locale={{
                emptyText: <Empty description={t("noData")} />,
              }}
            />
          </Card>
        </Col>

        {/* ─── Right: Activity & Quick Actions ────────────── */}
        <Col xs={24} lg={8}>
          {/* Quick Actions */}
          <Card title={t("quickActions")} style={{ marginBottom: 16 }}>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Button block type="primary" icon={<ShoppingCartOutlined />} href="/orders/create">
                {t("createOrder")}
              </Button>
              <Button block icon={<CodeSandboxOutlined />} href="/inventory">
                {t("checkInventory")}
              </Button>
              <Button block icon={<TruckOutlined />} href="/shipments">
                {t("trackShipments")}
              </Button>
              <Button block danger ghost icon={<WarningOutlined />} href="/discrepancies">
                {t("viewDiscrepancies")}
              </Button>
            </Space>
          </Card>

          {/* Recent Activity */}
          <Card title={t("recentActivity")}>
            {dashboardData?.recent_activity?.length ? (
              <Timeline
                mode="left"
                items={dashboardData.recent_activity.map((activity) => ({
                  label: (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </Text>
                  ),
                  color: getActivityColor(activity.status),
                  dot: getActivityIcon(activity.type),
                  children: (
                    <Space direction="vertical" size={4}>
                      <Tag color={getActivityColor(activity.status)}>{t(activity.type)}</Tag>
                      <Text>{activity.description}</Text>
                    </Space>
                  ),
                }))}
              />
            ) : (
              <Empty description={t("noRecentActivity")} />
            )}
          </Card>
        </Col>
      </Row>
    </Fragment>
  );
}
