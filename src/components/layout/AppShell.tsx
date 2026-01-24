import React from "react";
import { Layout, theme } from "antd";

import AppSider from "./AppSider";
import AppHeader from "./AppHeader";

const { Header, Sider, Content } = Layout;

type MenuRoute = {
  key: string;
  label: string;
  path: string;
  icon?: React.ReactNode;
  permission?: string;
  children?: MenuRoute[];
  component?: React.ComponentType<any>;
};

type Props = {
  i18nLang: string;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  color: string;
  isDarkMode: boolean;
  colorBgContainer: string;
  menuRoutes: MenuRoute[];
  onOpenSettings: () => void;
  children: React.ReactNode;
};

const AppShell: React.FC<Props> = ({
  i18nLang,
  collapsed,
  setCollapsed,
  color,
  isDarkMode,
  colorBgContainer,
  menuRoutes,
  onOpenSettings,
  children,
}) => {
  return (
    <Layout
      className={`global-container ${isDarkMode ? "dark" : ""}`}
      style={{ justifyContent: "flex-end", minHeight: "100svh" }}
    >
      <AppSider i18nLang={i18nLang} collapsed={collapsed} color={color} menuRoutes={menuRoutes} />

      <Layout
        className="site-layout"
        style={{
          maxWidth: `calc(100% - ${collapsed ? "80px" : "200px"})`,
          transition: "max-width 0.3s",
        }}
      >
        <AppHeader
          color={color}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onOpenSettings={onOpenSettings}
        />

        <Content
          style={{
            padding: 24,
            minHeight: 280,
            background: isDarkMode ? "transparent" : colorBgContainer,
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppShell;
