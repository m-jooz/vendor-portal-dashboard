import React from "react";
import type { ColumnsType } from "antd/es/table";
import { Badge, Space, Tag, Typography } from "antd";

import ActionView from "@/components/button/ActionView";
import ActionEdit from "@/components/button/ActionEdit";
import ActionDelete from "@/components/button/ActionDelete";
import { UserRoles, UserRow, UserStatus } from "./Users.types";

type Handlers = {
  onView: (user: UserRow) => void;
  onEdit: (user: UserRow) => void;
  onDelete: (user: UserRow) => void;
};

export const renderRole = (role: UserRoles) => {
  const map: Record<number, { color: string; label: string }> = {
    1: { color: "geekblue", label: "Admin" },
    2: { color: "purple", label: "Manager" },
    3: { color: "green", label: "Agent" },
    4: { color: "default", label: "Viewer" },
  };

  const r = map[role?.id] ?? { color: "default", label: role?.name ?? "—" };
  return <Tag color={r.color}>{r.label}</Tag>;
};

export const renderStatus = (status: UserStatus) => {
  const map: Record<string, { badge: "success" | "warning" | "error"; label: string }> = {
    active: { badge: "success", label: "Active" },
    pending: { badge: "warning", label: "Pending" },
    disabled: { badge: "error", label: "Disabled" },
  };

  const s = map[status?.key] ?? { badge: "warning", label: status?.name ?? "—" };

  return (
    <Space>
      <Badge status={s.badge} />
      <Typography.Text>{s.label}</Typography.Text>
    </Space>
  );
};

export const buildUsersColumns = ({ onView, onEdit, onDelete }: Handlers): ColumnsType<UserRow> => [
  { title: "ID", dataIndex: "id", key: "id" },
  { title: "Name", dataIndex: "name", key: "name" },
  { title: "Email", dataIndex: "email", key: "email" },
  {
    title: "Role",
    dataIndex: "role",
    key: "role",
    render: (role) => renderRole(role),
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (status) => renderStatus(status),
  },
  { title: "Branch", dataIndex: "branch", key: "branch" },
  {
    title: "Action",
    key: "action",
    render: (_: any, record: UserRow) => (
      <Space>
        <ActionView title="View" onClick={() => onView(record)} />
        <ActionEdit title="Edit" onClick={() => onEdit(record)} />
        <ActionDelete title="Delete" onConfirm={() => onDelete(record)} />
      </Space>
    ),
  },
];
