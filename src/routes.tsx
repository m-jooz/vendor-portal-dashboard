import { lazy } from "react";
const Dashboard = lazy(() => import("@/pages/Dashboard/VendorDashboard"));
const HooksTest = lazy(() => import("@/pages/HookPlayground"));

const asnManagement = lazy(() => import("@/pages/AsnManagement/AsnManagement"));

import Icon, {
  MenuUnfoldOutlined,
  UserOutlined,
  ApiOutlined,
  BankOutlined,
  ProductOutlined,
} from "@ant-design/icons";
import InventoryDashboard from "./pages/Inventory/InventoryDashboard";
import VendorProfile from "./pages/Profile/VendorProfile";

type MenuRoute = {
  key: string;
  label: string;
  path: string;
  icon?: React.ReactNode;
  permission?: string;
  children?: MenuRoute[];
  component: React.ComponentType<any> | React.LazyExoticComponent<React.ComponentType<any>>;
};

const groupedRoutes: MenuRoute[] = [
  {
    key: "dashboard",
    label: "dashboard",
    component: Dashboard,
    icon: <MenuUnfoldOutlined />,
    permission: "dashboard",
    path: "/dashboard",
  },

  {
    key: "inventory-dashboard",
    label: "Inventory Dashboard",
    component: InventoryDashboard,
    icon: <BankOutlined />,
    permission: "read:inventory",
    path: "/inventory-dashboard",
  },

  {
    key: "asn-management",
    label: "ASN Management",
    component: asnManagement,
    icon: <ProductOutlined />,
    permission: "read:asn",
    path: "/asn-management",
  },
  {
    key: "vendor-profile",
    label: "Vendor Profile",
    component: VendorProfile,
    icon: <UserOutlined />,
    permission: "read:vendor",
    path: "/vendor-profile",
  },
  {
    key: "hook-test",
    label: "Hook Test",
    component: HooksTest,
    icon: <ApiOutlined />,
    permission: "hookTest",
    path: "/hook-test",
  },
];
export default groupedRoutes;
