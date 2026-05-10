import { Fragment, useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Col,
  DatePicker,
  Divider,
  Flex,
  Row,
  Select,
  Space,
  Table,
  Typography,
  message,
} from "antd";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { useGet } from "@/hooks/axios/use-get";
import { usePost } from "@/hooks/axios/use-post";
import Filter from "@/components/input/Filter";
import ActionAdd from "@/components/button/ActionAdd";
import { ReloadOutlined } from "@ant-design/icons";
import { AsnManagementColumns } from "./asn.management.columns";
import { AsnManagementRow, AsnManagementState, AsnManagementResponse } from "./asn.management.type";
import UploadAsnDrawer from "./UploadAsn/UploadAsnDrawer";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const initialValue: AsnManagementState = {
  asnDrawerOpen: false,
  statusFilter: undefined,
  searchTerm: "",
  inTransitDateRange: [null, null],
  receivedDateRange: [null, null],
};

export default function AsnManagement() {
  const { t } = useTranslation();

  const [states, changeStates] = useReducer(
    (currentVal: AsnManagementState, newVal: Partial<AsnManagementState>) => ({
      ...currentVal,
      ...newVal,
    }),
    initialValue
  );

  // ─── Data Fetching ──────────────────────────────────────
  const {
    request: getAsnList,
    data: rawData,
    loading,
    lastParams,
  } = useGet("/asn", {
    autoRun: true,
  });

  const asnData = rawData as AsnManagementResponse | undefined;

  const { request: shipAsnRequest } = usePost("/asn/ship");

  // ─── Effects ────────────────────────────────────────────
  useEffect(() => {
    const filters: Record<string, any> = {};

    if (states.statusFilter) filters.status = states.statusFilter;
    if (states.searchTerm) filters.search = states.searchTerm;
    if (states.inTransitDateRange[0] && states.inTransitDateRange[1]) {
      filters.in_transit_from = states.inTransitDateRange[0].format("YYYY-MM-DD");
      filters.in_transit_to = states.inTransitDateRange[1].format("YYYY-MM-DD");
    }
    if (states.receivedDateRange[0] && states.receivedDateRange[1]) {
      filters.received_from = states.receivedDateRange[0].format("YYYY-MM-DD");
      filters.received_to = states.receivedDateRange[1].format("YYYY-MM-DD");
    }

    getAsnList(filters);
  }, [states.statusFilter, states.searchTerm, states.inTransitDateRange, states.receivedDateRange]);

  // ─── Handlers ───────────────────────────────────────────
  const handleView = (record: AsnManagementRow) => {
    console.log("View:", record);
    // TODO: Open detail modal/drawer
  };

  const handlePrintManifest = (record: AsnManagementRow) => {
    console.log("Print:", record);
    // TODO: Open print dialog
  };

  const handleShipAsn = (record: AsnManagementRow) => {
    shipAsnRequest({ asn_id: record.id })
      .then(() => {
        message.success(t("asnShippedSuccessfully"));
        getAsnList();
      })
      .catch(() => {
        message.error(t("asnShipFailed"));
      });
  };

  const handleSearch = (params: { search: string }) => {
    changeStates({ searchTerm: params.search });
  };

  const handleStatusChange = (value: string | undefined) => {
    changeStates({ statusFilter: value });
  };

  const handleInTransitDateChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    changeStates({ inTransitDateRange: dates || [null, null] });
  };

  const handleReceivedDateChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    changeStates({ receivedDateRange: dates || [null, null] });
  };

  return (
    <Fragment>
      {/* ─── Header ─────────────────────────────────────── */}
      <Flex justify="space-between" align="flex-end">
        <Title level={4} style={{ margin: 0 }}>
          {t("asnManagement")}
        </Title>

        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => getAsnList()} loading={loading}>
            {t("refresh")}
          </Button>
          <ActionAdd title={t("addAsn")} onClick={() => changeStates({ asnDrawerOpen: true })} />
        </Space>
      </Flex>

      <Divider style={{ margin: "12px 0" }} />

      {/* ─── Filters ────────────────────────────────────── */}
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={6} lg={4}>
          <Filter fetch={handleSearch} placeholder={t("searchAsn")} />
        </Col>

        <Col xs={24} sm={12} md={6} lg={4}>
          <Select
            allowClear
            placeholder={t("selectStatus")}
            value={states.statusFilter}
            style={{ width: "100%" }}
            onChange={handleStatusChange}
            options={[
              { value: "pending", label: t("pending") },
              { value: "in_transit", label: t("inTransit") },
              { value: "partly_received", label: t("partlyReceived") },
              { value: "rejected", label: t("rejected") },
            ]}
          />
        </Col>

        <Col xs={24} sm={12} md={6} lg={5}>
          <Text strong>{t("inTransitDate")}</Text>
          <RangePicker
            style={{ width: "100%", marginTop: 6 }}
            value={states.inTransitDateRange}
            onChange={handleInTransitDateChange}
            placeholder={[t("from"), t("to")]}
          />
        </Col>

        <Col xs={24} sm={12} md={6} lg={5}>
          <Text strong>{t("receivedDate")}</Text>
          <RangePicker
            style={{ width: "100%", marginTop: 6 }}
            value={states.receivedDateRange}
            onChange={handleReceivedDateChange}
            placeholder={[t("from"), t("to")]}
          />
        </Col>
      </Row>

      <br />

      {/* ─── Table ──────────────────────────────────────── */}
      <Table<AsnManagementRow>
        rowKey="id"
        columns={AsnManagementColumns({
          onView: handleView,
          onPrintManifest: handlePrintManifest,
          onShipAsn: handleShipAsn,
          t,
        })}
        dataSource={asnData?.data || []}
        loading={loading}
        pagination={{
          total: asnData?.meta?.total || 0,
          current: Number(lastParams?.page) || 1,
          pageSize: Number(lastParams?.limit) || 10,
          showSizeChanger: true,
          onChange: (page, pageSize) => {
            getAsnList({ page, limit: pageSize });
          },
        }}
        scroll={{ x: "max-content" }}
        bordered
        size="middle"
      />

      {/* ─── Drawer ─────────────────────────────────────── */}
      {states.asnDrawerOpen && (
        <UploadAsnDrawer
          open={states.asnDrawerOpen}
          onClose={() => changeStates({ asnDrawerOpen: false })}
        />
      )}
    </Fragment>
  );
}
