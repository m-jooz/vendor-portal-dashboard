import { Card, Divider, Flex, Form, Space, Table, Typography, message } from "antd";
import React, { useReducer } from "react";
import Filter from "@/components/input/Filter";

import { DownloadOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import ActionAdd from "@/components/button/ActionAdd";
import { useDelete } from "@/hooks/axios/use-delete";
import { useGet } from "@/hooks/axios/use-get";
import { UserDrawer } from "./UserDrawer";
import { UserRow } from "./Users.types";
import { usePatch } from "@/hooks/axios/use-patch";
import { buildUsersColumns } from "./UsersColumns";
const { Title } = Typography;

// start billing reducer
type DrawerMode = "create" | "edit" | null;

interface StateType {
  search: string;
  roleKey: string | number | null;
  statusKey: string | number | null;
  selectedUser: UserRow | null;
  drawerMode: DrawerMode;
}

const initialState: StateType = {
  search: "",
  roleKey: null,
  statusKey: null,
  selectedUser: null,
  drawerMode: null,
};

function UserList() {
  const [states, changeStatus] = useReducer(
    (currentVal: StateType, newVal: Partial<StateType>): StateType => ({
      ...currentVal,
      ...newVal,
    }),
    initialState
  );
  const [form] = Form.useForm();

  const { request, data, setData } = useGet("/users", { autoRun: true });
  const { request: deleteRequest } = useDelete("/users", { autoRun: false });
  const { request: patchRequest } = usePatch("/users/" + states.selectedUser?.id, {
    autoRun: false,
  });
  const {
    request: rolesRequest,
    data: rolesData,
    setData: setRolesData,
  } = useGet("/roles", { autoRun: true });
  const {
    request: statusRequest,
    data: statusData,
    setData: setStatusData,
  } = useGet("/userStatus", {
    autoRun: true,
  });

  const rows: UserRow[] = Array.isArray(data) ? data : [];
  const roles = Array.isArray(rolesData) ? rolesData : [];
  const status = Array.isArray(statusData) ? statusData : [];

  const ROLE_OPTIONS = roles.map((r: any) => ({ label: r.name, value: r.id }));
  const STATUS_OPTIONS = status.map((r: any) => ({ label: r.name, value: r.key }));

  //open User drawer
  const openUserDrawer = (user: UserRow) => {
    changeStatus({ drawerMode: "create", selectedUser: user });
  };
  //open drawer
  const editUserDrawer = (user: UserRow) => {
    changeStatus({ drawerMode: "edit", selectedUser: user });
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      branch: user.branch,
    });
  };

  //filter function
  const filteredUsers = () => {
    const q = states.search.trim().toLowerCase();

    return rows.filter((u) => {
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q);

      const matchRole =
        states.roleKey === null ? true : Number(u.role.id) === Number(states.roleKey);

      const matchStatus =
        states.statusKey === null ? true : String(u.status.key) === String(states.statusKey);

      return matchSearch && matchRole && matchStatus;
    });
  };

  async function handleDelete(record: UserRow) {
    try {
      await deleteRequest({ id: record.id, showDefaultMessage: false }); // ✅ أهم سطر
      message.success(`Deleted ${record.name}`);
      setData((prev: any) => {
        // Case 1: response is { users: [...] }
        if (prev && Array.isArray(prev.users)) {
          return { ...prev, users: prev.users.filter((u: UserRow) => u.id !== record.id) };
        }

        // Case 2: response is array [...]
        if (Array.isArray(prev)) {
          return prev.filter((u: UserRow) => u.id !== record.id);
        }

        return prev;
      });
    } catch {
      message.error("Delete failed");
    }
  }

  async function handleSave(userId: string, values: Partial<UserRow>) {
    try {
      await patchRequest(values);

      setData((prev: any) =>
        Array.isArray(prev)
          ? prev.map((u: UserRow) => (u.id === userId ? { ...u, ...values } : u))
          : prev
      );
    } catch {
      message.error("Update failed");
    }
  }

  const columns = buildUsersColumns({
    onView: openUserDrawer,
    onEdit: editUserDrawer,
    onDelete: handleDelete,
  });

  return (
    <div style={{ padding: 16 }}>
      <Flex justify="space-between" align="flex-end">
        <Title level={4} style={{ margin: 0 }}>
          Users
        </Title>

        <Space>
          <ActionAdd title="Add User" icon={<PlusOutlined />} />
          <ActionAdd title="Export Users" icon={<DownloadOutlined />} />
          <ActionAdd title="Reload" icon={<ReloadOutlined />} onClick={() => request()} />
        </Space>
      </Flex>
      <Divider />
      {/* Body Card */}
      <Card>
        <Flex gap={12} wrap="wrap" align="center">
          <Filter
            placeholder="Search users..."
            fetch={({ search }) => changeStatus({ search: search })}
          />
        </Flex>

        <Divider />

        <Table<UserRow>
          rowKey="id"
          columns={columns}
          dataSource={filteredUsers()}
          pagination={{ pageSize: 8 }}
        />
      </Card>
      {/* User Details Drawer */}
      <UserDrawer
        drawerMode={states.drawerMode}
        selectedUser={states.selectedUser}
        onClose={() => changeStatus({ selectedUser: null, drawerMode: null })}
        onSave={handleSave}
      />
      {/* End create user drawer */}
    </div>
  );
}

export default UserList;
