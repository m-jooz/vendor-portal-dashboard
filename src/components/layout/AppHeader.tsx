import React from "react";
import { Row, Button, Space, Popconfirm } from "antd";
import MenuUnfoldOutlined from "@ant-design/icons/MenuUnfoldOutlined";
import MenuFoldOutlined from "@ant-design/icons/MenuFoldOutlined";
import SettingOutlined from "@ant-design/icons/SettingOutlined";
import LogoutOutlined from "@ant-design/icons/LogoutOutlined";
import { Layout } from "antd";
import { useNavigate } from "react-router-dom";
import { LOCAL_STORAGE_NAME } from "@/configs/constants";

const { Header } = Layout;

type Props = {
  color: string;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  onOpenSettings: () => void;
};

const AppHeader: React.FC<Props> = ({ color, collapsed, setCollapsed, onOpenSettings }) => {
  const navigate = useNavigate();

  const onLogout = () => {
    localStorage.removeItem(LOCAL_STORAGE_NAME);
    navigate("/login", { replace: true });
  };

  return (
    <Header
      style={{
        padding: 0,
        background: color,
      }}
    >
      <Row
        justify="space-between"
        align="middle"
        style={{
          width: "98%",
          height: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
          }}
        >
          {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
            className: "trigger",
            onClick: () => setCollapsed(!collapsed),
            style: { color: "white", fontSize: "30px" },
          })}
        </div>

        <Space>
          <Popconfirm
            title="Logout"
            description="Are you sure you want to logout?"
            okText="Logout"
            cancelText="Cancel"
            onConfirm={onLogout}
          >
            <Button style={{ margin: "0 10px" }} icon={<LogoutOutlined />} />
          </Popconfirm>

          <Button
            style={{ margin: "0 10px" }}
            onClick={onOpenSettings}
            icon={<SettingOutlined />}
          />
        </Space>
      </Row>
    </Header>
  );
};

export default AppHeader;
