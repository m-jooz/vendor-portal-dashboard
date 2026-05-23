import { Fragment, useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Col,
  DatePicker,
  Divider,
  Flex,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Typography,
  message,
} from "antd";
import type { Dayjs } from "dayjs";
import { useGet } from "@/hooks/axios/use-get";
import Filter from "@/components/input/Filter";
import ActionAdd from "@/components/button/ActionAdd";
import { ReloadOutlined } from "@ant-design/icons";
import { AsnManagementColumns } from "./asn.management.columns";
import {
  AsnDetailResponse,
  AsnManagementRow,
  AsnManagementState,
  AsnManagementResponse,
} from "./asn.management.type";
import UploadAsnDrawer from "./UploadAsn/UploadAsnDrawer";
import ViewAsnDrawer from "./ViewAsn/ViewAsnDrawer";
import { AsnManifest } from "./Manifest";
import { handlePrintClick } from "@/function/printOnclick";
import { changeStatus } from "./shared_function";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const initialValue: AsnManagementState = {
  asnDrawerOpen: false,
  viewAsnId: null,
  viewAsnNeedsRefresh: false,
  printManifestRecord: null,
  driverName: "",
  statusFilter: undefined,
  searchTerm: "",
  inTransitDateRange: [null, null],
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
  } = useGet<AsnManagementResponse>("/asn/by-supplier", { autoRun: true });

  const asnResponse = rawData as AsnManagementResponse | null;
  const asnRows: AsnManagementRow[] = asnResponse?.data ?? [];
  const asnMeta = asnResponse?.meta ?? { total: 0 };

  const { request: fetchAsnDetail, loading: manifestLoading } = useGet<AsnDetailResponse>("/asn");

  // ─── Effects ────────────────────────────────────────────
  useEffect(() => {
    const filters: Record<string, any> = {};
    if (states.statusFilter) filters.status = states.statusFilter;
    if (states.searchTerm) filters.search = states.searchTerm;
    if (states.inTransitDateRange[0] && states.inTransitDateRange[1]) {
      filters.in_transit_from = states.inTransitDateRange[0].format("YYYY-MM-DD");
      filters.in_transit_to = states.inTransitDateRange[1].format("YYYY-MM-DD");
    }
    getAsnList(filters);
  }, [states.statusFilter, states.searchTerm, states.inTransitDateRange]);

  // ─── Handlers ───────────────────────────────────────────
  const handleView = (record: AsnManagementRow) => {
    changeStates({ viewAsnId: record.id });
  };

  const handlePrintManifest = (record: AsnManagementRow) => {
    changeStates({ printManifestRecord: record, driverName: "" });
  };

  const handleConfirmPrint = async () => {
    if (!states.printManifestRecord) return;

    try {
      const res = (await fetchAsnDetail({
        id: states.printManifestRecord.id,
      })) as AsnDetailResponse;
      const asn = res?.data;
      if (!asn) {
        message.error(t("failedToLoadAsn"));
        return;
      }

      const trimmedDriver = states.driverName.trim();
      const html = AsnManifest({
        asnNumber: asn.asn_number,
        supplierName: asn.supplier?.name ?? "-",
        createdAt: asn.created_at,
        status: asn.status,
        boxQty: asn.box_qty,
        skuCount: asn.sku_count,
        skuQty: asn.sku_qty,
        ...(trimmedDriver ? { driverName: trimmedDriver } : {}),
        boxes: asn.asnFmBoxes.map((box) => ({
          boxName: box.boxName,
          barcode: box.barcode,
          items: box.asnFmItems.map((item) => ({
            skuNumber: item.skuNumber,
            name: item.name,
            quantity: item.quantity,
            categoryName: item.category?.name ?? "-",
          })),
        })),
      });

      handlePrintClick(html);
      changeStates({ printManifestRecord: null, driverName: "" });
    } catch {
      message.error(t("failedToLoadAsn"));
    }
  };

  const handleShipAsn = (record: AsnManagementRow) => {
    changeStatus({ entity_type: "asn", entity_id: record.id, new_status: "in_transit" })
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
      <Row gutter={[12, 12]} align="middle" style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={7} lg={6}>
          <Filter fetch={handleSearch} placeholder={t("searchAsn")} />
        </Col>

        <Col xs={24} sm={12} md={6} lg={5}>
          <Select
            allowClear
            placeholder={t("selectStatus")}
            value={states.statusFilter}
            style={{ width: "100%" }}
            onChange={handleStatusChange}
            options={[
              { value: "created", label: t("Created") },
              { value: "pending", label: t("pending") },
              { value: "in_transit", label: t("inTransit") },
              { value: "partly_received", label: t("partlyReceived") },
              { value: "rejected", label: t("rejected") },
            ]}
          />
        </Col>

        <Col xs={24} sm={12} md={8} lg={7}>
          <RangePicker
            style={{ width: "100%" }}
            value={states.inTransitDateRange}
            onChange={handleInTransitDateChange}
            placeholder={[t("inTransitDate") + " " + t("from"), t("to")]}
          />
        </Col>
      </Row>

      {/* ─── Table ──────────────────────────────────────── */}
      <Table<AsnManagementRow>
        rowKey="id"
        columns={AsnManagementColumns({
          onView: handleView,
          onPrintManifest: handlePrintManifest,
          onShipAsn: handleShipAsn,
          t,
        })}
        dataSource={asnRows}
        loading={loading}
        pagination={{
          total: Number(asnMeta?.total) || 0,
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

      {/* ─── Print Manifest Modal ────────────────────────── */}
      <Modal
        title={t("printManifest")}
        open={!!states.printManifestRecord}
        onOk={handleConfirmPrint}
        onCancel={() => changeStates({ printManifestRecord: null, driverName: "" })}
        okText={t("printManifest")}
        cancelText={t("cancel")}
        confirmLoading={manifestLoading}
        width={420}
      >
        <Flex vertical gap={8} style={{ padding: "12px 0" }}>
          <Text>{t("driverNameOptional")}</Text>
          <Input
            placeholder={t("enterDriverName")}
            value={states.driverName}
            onChange={(e) => changeStates({ driverName: e.target.value })}
            onPressEnter={handleConfirmPrint}
            allowClear
          />
        </Flex>
      </Modal>

      {/* ─── Drawers ─────────────────────────────────────── */}
      {states.asnDrawerOpen && (
        <UploadAsnDrawer
          open={states.asnDrawerOpen}
          onClose={() => changeStates({ asnDrawerOpen: false })}
          onSuccess={() => getAsnList()}
        />
      )}

      {states.viewAsnId && (
        <ViewAsnDrawer
          open={!!states.viewAsnId}
          asnId={states.viewAsnId}
          onClose={() => {
            if (states.viewAsnNeedsRefresh) getAsnList();
            changeStates({ viewAsnId: null, viewAsnNeedsRefresh: false });
          }}
          onPrinted={() => changeStates({ viewAsnNeedsRefresh: true })}
        />
      )}
    </Fragment>
  );
}
