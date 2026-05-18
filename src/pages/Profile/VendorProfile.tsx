import {
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Empty,
  Flex,
  Form,
  Input,
  List,
  message,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import React, { Fragment, useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";
import { useGet } from "@/hooks/axios/use-get";
import { usePatch } from "@/hooks/axios/use-patch";
import { usePost } from "@/hooks/axios/use-post";
import type {
  ProfileState,
  ProfileFormValues,
  PasswordFormValues,
  VendorProfileType,
  CategoriesResponse,
} from "./profile.type";
import {
  EditOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  UserOutlined,
  EnvironmentOutlined,
  BankOutlined,
  CalendarOutlined,
  SaveOutlined,
  CloseOutlined,
  TagOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const initialState: ProfileState = {
  mode: "view",
  showPasswordModal: false,
  loading: false,
};

export default function VendorProfile() {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const [states, changeStatus] = useReducer(
    (currentVal: ProfileState, newVal: Partial<ProfileState>): ProfileState => ({
      ...currentVal,
      ...newVal,
    }),
    initialState
  );

  // ─── Data Fetching ────────────────────────────────────────
  const {
    request: getProfile,
    data: rawData,
    loading: profileLoading,
  } = useGet("/vendor/profile", {});

  const {
    request: getCategories,
    data: categoriesRaw,
    loading: categoriesLoading,
  } = useGet("/categories/by-supplier", { autoRun: false });

  const { request: updateProfile, loading: updateLoading } = usePatch("/vendor/profile", {});
  const { request: changePassword, loading: passwordLoading } = usePost("/vendor/change-password");

  const profileData = rawData as { data: VendorProfileType } | undefined;
  const vendor = profileData?.data;

  const categoriesData = categoriesRaw as CategoriesResponse | undefined;
  const categories = categoriesData?.data || [];

  // ─── Fill Form on Edit ────────────────────────────────────
  useEffect(() => {
    if (vendor && states.mode === "edit") {
      form.setFieldsValue({
        company_name: vendor.company_name,
        contact_person: vendor.contact_person,
        email: vendor.email,
        phone: vendor.phone,
        website: vendor.website,
        business_type: vendor.business_type,
        tax_number: vendor.tax_number,
        address_title: vendor.address?.title,
        country: vendor.address?.country,
        city: vendor.address?.city,
        street: vendor.address?.street,
        building: vendor.address?.building,
        postal_code: vendor.address?.postal_code,
      });
    }
  }, [vendor, states.mode, form]);

  // ─── Handlers ─────────────────────────────────────────────
  const handleEdit = () => changeStatus({ mode: "edit" });
  const handleCancel = () => {
    changeStatus({ mode: "view" });
    form.resetFields();
  };

  const handleSave = async (values: ProfileFormValues) => {
    try {
      await updateProfile({
        company_name: values.company_name,
        contact_person: values.contact_person,
        email: values.email,
        phone: values.phone,
        website: values.website,
        business_type: values.business_type,
        tax_number: values.tax_number,
        address: {
          title: values.address_title,
          country: values.country,
          city: values.city,
          street: values.street,
          building: values.building,
          postal_code: values.postal_code,
        },
      });
      message.success(t("profileUpdated"));
      changeStatus({ mode: "view" });
      getProfile();
    } catch {
      message.error(t("updateFailed"));
    }
  };

  const handlePasswordChange = async (values: PasswordFormValues) => {
    try {
      await changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      message.success(t("passwordChanged"));
      changeStatus({ showPasswordModal: false });
      passwordForm.resetFields();
    } catch {
      message.error(t("passwordChangeFailed"));
    }
  };

  // ─── Render Loading ───────────────────────────────────────
  if (profileLoading && !vendor) {
    return (
      <Card loading>
        <Empty description={t("loading")} />
      </Card>
    );
  }

  // ─── Render Categories ────────────────────────────────────
  const renderCategories = () => {
    if (categoriesLoading) return <Spin size="small" />;
    if (!categories.length) return <Text type="secondary">{t("noCategories")}</Text>;

    return (
      <List
        size="small"
        dataSource={categories}
        renderItem={(item) => (
          <List.Item>
            <Space direction="vertical" size={4} style={{ width: "100%" }}>
              <Space>
                <Tag color="blue" icon={<BankOutlined />}>
                  {item.category?.name ?? "-"}
                </Tag>
              </Space>
              <Space wrap>
                {(item.category?.subCategories ?? []).map((sub) => (
                  <Tag key={sub.id} color="green">
                    {sub.name}
                  </Tag>
                ))}
              </Space>
            </Space>
          </List.Item>
        )}
      />
    );
  };

  // ─── Render View Mode ─────────────────────────────────────
  const renderViewMode = () => (
    <Fragment>
      {/* Header Card */}
      <Card style={{ marginBottom: 24, textAlign: "center" }}>
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Avatar
            size={120}
            src={vendor?.logo_url}
            icon={<UserOutlined />}
            style={{ backgroundColor: "#1677ff" }}
          />
          <Space direction="vertical" size={4}>
            <Title level={3} style={{ margin: 0 }}>
              {vendor?.company_name}
            </Title>
            <Tag color="blue">{vendor?.business_type}</Tag>
          </Space>
          <Space>
            <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
              {t("editProfile")}
            </Button>
            <Button
              icon={<LockOutlined />}
              onClick={() => changeStatus({ showPasswordModal: true })}
            >
              {t("changePassword")}
            </Button>
          </Space>
        </Space>
      </Card>

      <Row gutter={[16, 16]}>
        {/* Company Info */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <BankOutlined />
                {t("companyInformation")}
              </Space>
            }
          >
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label={t("companyName")}>{vendor?.company_name}</Descriptions.Item>
              <Descriptions.Item label={t("contactPerson")}>
                {vendor?.contact_person}
              </Descriptions.Item>
              <Descriptions.Item label={t("email")}>
                <Space>
                  <MailOutlined />
                  {vendor?.email}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label={t("phone")}>
                <Space>
                  <PhoneOutlined />
                  {vendor?.phone}
                </Space>
              </Descriptions.Item>
              {vendor?.website && (
                <Descriptions.Item label={t("website")}>
                  <Space>
                    <GlobalOutlined />
                    <a href={vendor.website} target="_blank" rel="noopener noreferrer">
                      {vendor.website}
                    </a>
                  </Space>
                </Descriptions.Item>
              )}
              {vendor?.tax_number && (
                <Descriptions.Item label={t("taxNumber")}>{vendor.tax_number}</Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>

        {/* ✅ Categories Card */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <TagOutlined />
                {t("categories")}
              </Space>
            }
          >
            {renderCategories()}
          </Card>
        </Col>

        {/* Address Info */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <EnvironmentOutlined />
                {t("addressInformation")}
              </Space>
            }
          >
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label={t("addressTitle")}>
                {vendor?.address?.title}
              </Descriptions.Item>
              <Descriptions.Item label={t("country")}>{vendor?.address?.country}</Descriptions.Item>
              <Descriptions.Item label={t("city")}>{vendor?.address?.city}</Descriptions.Item>
              <Descriptions.Item label={t("street")}>{vendor?.address?.street}</Descriptions.Item>
              <Descriptions.Item label={t("building")}>
                {vendor?.address?.building}
              </Descriptions.Item>
              {vendor?.address?.postal_code && (
                <Descriptions.Item label={t("postalCode")}>
                  {vendor.address.postal_code}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>

        {/* Account Info */}
        <Col xs={24}>
          <Card
            title={
              <Space>
                <CalendarOutlined />
                {t("accountInformation")}
              </Space>
            }
          >
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label={t("memberSince")}>
                {new Date(vendor?.created_at || "").toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label={t("lastUpdated")}>
                {new Date(vendor?.updated_at || "").toLocaleDateString()}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </Fragment>
  );

  // ─── Render Edit Mode (بدون تغيير كبير) ─────────────────
  const renderEditMode = () => (
    <Card
      title={
        <Space>
          <EditOutlined />
          {t("editProfile")}
        </Space>
      }
      extra={
        <Space>
          <Button icon={<CloseOutlined />} onClick={handleCancel}>
            {t("cancel")}
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={updateLoading}
            onClick={() => form.submit()}
          >
            {t("save")}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSave} autoComplete="off">
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Form.Item name="company_name" label={t("companyName")} rules={[{ required: true }]}>
              <Input prefix={<BankOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="contact_person"
              label={t("contactPerson")}
              rules={[{ required: true }]}
            >
              <Input prefix={<UserOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="email" label={t("email")} rules={[{ required: true, type: "email" }]}>
              <Input prefix={<MailOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="phone" label={t("phone")} rules={[{ required: true }]}>
              <Input prefix={<PhoneOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="website" label={t("website")}>
              <Input prefix={<GlobalOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="business_type" label={t("businessType")}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="tax_number" label={t("taxNumber")}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="vertical">{t("addressInformation")}</Divider>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Form.Item name="address_title" label={t("addressTitle")} rules={[{ required: true }]}>
              <Input prefix={<EnvironmentOutlined />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="country" label={t("country")} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="city" label={t("city")} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="street" label={t("street")} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="building" label={t("building")} rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="postal_code" label={t("postalCode")}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );

  return (
    <Fragment>
      <Title level={4} style={{ marginBottom: 24 }}>
        {t("vendorProfile")}
      </Title>

      {states.mode === "view" ? renderViewMode() : renderEditMode()}

      {/* Password Change Modal */}
      <Modal
        title={
          <Space>
            <LockOutlined />
            {t("changePassword")}
          </Space>
        }
        open={states.showPasswordModal}
        onCancel={() => {
          changeStatus({ showPasswordModal: false });
          passwordForm.resetFields();
        }}
        footer={null}
        destroyOnClose
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordChange}
          autoComplete="off"
        >
          <Form.Item
            name="current_password"
            label={t("currentPassword")}
            rules={[{ required: true }]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item
            name="new_password"
            label={t("newPassword")}
            rules={[{ required: true }, { min: 8, message: t("passwordMinLength") }]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item
            name="confirm_password"
            label={t("confirmPassword")}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("new_password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t("passwordsDoNotMatch")));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              block
              htmlType="submit"
              loading={passwordLoading}
              icon={<SaveOutlined />}
            >
              {t("changePassword")}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Fragment>
  );
}
