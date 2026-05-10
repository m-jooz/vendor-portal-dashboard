import { TFunction } from "i18next";

// ─── Main State ─────────────────────────────────────────────
export interface DashboardState {
  dateRange: "today" | "week" | "month" | "year";
  loading: boolean;
}

// ─── KPI Data ───────────────────────────────────────────────
export interface KPIData {
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  total_revenue: number;
  total_products: number;
  low_stock_items: number;
}

// ─── Chart Data ─────────────────────────────────────────────
export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface OrderStatusChart {
  pending: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
}

// ─── Recent Activity ────────────────────────────────────────
export interface ActivityItem {
  id: string;
  type: "order" | "shipment" | "return" | "discrepancy";
  description: string;
  timestamp: string;
  status: "success" | "warning" | "error" | "info";
}

// ─── API Response ───────────────────────────────────────────
export interface DashboardResponse {
  statusCode: number;
  message: string;
  data: {
    kpi: KPIData;
    order_status: OrderStatusChart;
    revenue_chart: ChartDataPoint[];
    top_products: { name: string; sales: number }[];
    recent_activity: ActivityItem[];
  };
}

// ─── Props ──────────────────────────────────────────────────
export interface KPICardProps {
  title: string;
  value: number | string;
  prefix?: React.ReactNode;
  suffix?: string;
  color: string;
  trend?: number; // positive or negative percentage
  loading: boolean;
}

export interface ActivityListProps {
  activities: ActivityItem[];
  t: TFunction;
}
