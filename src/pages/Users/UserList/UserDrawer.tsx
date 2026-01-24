import { useEffect } from "react";
import { renderRole, renderStatus } from "./UsersColumns";

import { Button, Descriptions, Form, Input, Space } from "antd";
import DrawerDirection from "@/components/drawer/DrawerDirection";
import { UserRow } from "./Users.types";
type Props = {
  drawerMode: "create" | "edit" | null;
  selectedUser: UserRow | null;
  onClose: () => void;
  onSave: (userId: string, value: Partial<UserRow>) => Promise<void>;
};
export function UserDrawer({ drawerMode, selectedUser, onClose, onSave }: Props) {
  const [form] = Form.useForm();
  useEffect(() => {
    if (drawerMode === "edit" && selectedUser) {
      form.setFieldsValue({
        name: selectedUser.name,
        email: selectedUser.email,
        branch: selectedUser.branch,
      });
    }
  }, [drawerMode, selectedUser, form]);
  return (
    <DrawerDirection
      title={drawerMode === "create" ? "Create User" : "Edit User"}
      open={drawerMode !== null}
      onClose={onClose}
      width={420}
    >
      {selectedUser && (
        <>
          {drawerMode === "create" && (
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Name">{selectedUser.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedUser.email}</Descriptions.Item>
              <Descriptions.Item label="Role">{renderRole(selectedUser.role)}</Descriptions.Item>
              <Descriptions.Item label="Status">
                {renderStatus(selectedUser.status)}
              </Descriptions.Item>
              <Descriptions.Item label="Branch">{selectedUser.branch}</Descriptions.Item>
            </Descriptions>
          )}

          {drawerMode === "create" && (
            <Form
              form={form}
              layout="vertical"
              onFinish={async (values) => {
                if (!selectedUser) return;
                try {
                  await onSave(selectedUser.id, values);
                  onClose();
                } catch {}
              }}
            >
              <Form.Item name="name" label="Name" rules={[{ required: true }]}>
                <Input />
              </Form.Item>

              <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
                <Input />
              </Form.Item>

              <Form.Item name="branch" label="Branch" rules={[{ required: true }]}>
                <Input />
              </Form.Item>

              <Space>
                <Button onClick={onClose}>Cancel</Button>
                <Button type="primary" htmlType="submit">
                  Save
                </Button>
              </Space>
            </Form>
          )}
        </>
      )}
    </DrawerDirection>
  );
}
