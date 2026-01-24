import React from "react";
import { NavLink } from "react-router-dom";
import { Layout, Menu, ConfigProvider } from "antd";

import logo from "@/assets/svg/logo.svg";

const { Sider } = Layout;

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
  color: string;
  menuRoutes: MenuRoute[];
};

const AppSider: React.FC<Props> = ({ i18nLang, collapsed, color, menuRoutes }) => {
  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      style={{
        overflow: "auto",
        height: "100vh",
        position: "fixed",
        left: i18nLang == "en" ? 0 : "initial",
        right: i18nLang != "en" ? 0 : "initial",
        top: 0,
        bottom: 0,
        backgroundColor: color,
      }}
    >
      <div className="logo">
        <img
          src={logo}
          alt="logo side"
          style={
            collapsed
              ? { width: "50px", height: "50px", margin: "30px auto" }
              : { width: "100%", height: "100px", margin: "30px auto" }
          }
        />
      </div>

      <ConfigProvider
        theme={{
          components: {
            Menu: {
              itemColor: "var(--white-color)",
              itemHoverBg: "var(--secondary-color)",
              itemSelectedBg: "var(--white-color)",
              itemHoverColor: "var(--system-color)",
              itemSelectedColor: "var(--system-color)",
              itemBg: "var(--secondary-color)",
              subMenuItemSelectedColor: "var(--white-color)",
            },
          },
        }}
      >
        <Menu
          mode="inline"
          defaultSelectedKeys={["0"]}
          style={{
            backgroundColor: color,
          }}
        >
          {menuRoutes.map((item) =>
            item.children && item.children.length > 0 ? (
              <Menu.SubMenu
                className="submenu"
                key={item.key}
                icon={item.icon}
                title={
                  <NavLink to={item.path} style={{ color: "inherit" }}>
                    {item.label}
                  </NavLink>
                }
              >
                {item.children.map((child) => (
                  <Menu.Item key={child.key}>
                    <NavLink to={child.path}>
                      <span>{child.label}</span>
                    </NavLink>
                  </Menu.Item>
                ))}
              </Menu.SubMenu>
            ) : (
              <Menu.Item key={item.key} title={item.label} icon={item.icon}>
                <NavLink to={item.path}>
                  <span>{item.label}</span>
                </NavLink>
              </Menu.Item>
            )
          )}
        </Menu>
      </ConfigProvider>
    </Sider>
  );
};

export default AppSider;
