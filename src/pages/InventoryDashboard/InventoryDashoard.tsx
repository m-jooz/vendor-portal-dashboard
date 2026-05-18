import { Button, Card, Divider, Flex, Segmented, Space, Statistic, Table, Typography } from "antd";
import React, { Fragment, useEffect, useReducer } from "react";
import { useTranslation } from "react-i18next";
import {
    MainComponentType,
    InventoryResponse,
    InventoryRow
} from "./inventory.type";
import { InventoryColumns } from "./inventory.columns";
import { useGet } from "@/hooks/axios/use-get";
import { DiscrepancyModal } from "./DiscrepancyModal";
import { Filter } from "@/components/input/Filter";
import {
    DatabaseOutlined,
    WarningOutlined,
    ShoppingCartOutlined,
    AlertOutlined
} from "@ant-design/icons";

const { Title } = Typography;

const initialState: MainComponentType = {
    viewMode: "available",
    showDiscrepancyModal: false,
    selectedDiscrepancySKU: null,
    filterSKU: undefined,
    filterName: undefined,
    filterCategory: undefined,
    filterSubCategory: undefined,
    discrepancyLoading: false,
};

export default function InventoryDashboard() {
    const { t } = useTranslation();

    // ============================================
    // STATE MANAGEMENT (useReducer)
    // ============================================
    const [states, changeStatus] = useReducer(
        (currentVal: MainComponentType, newVal: Partial<MainComponentType>): MainComponentType => ({
            ...currentVal,
            ...newVal,
        }),
        initialState
    );

    // ============================================
    // DATA FETCHING
    // ============================================
    const {
        request: getInventory,
        data: inventoryData,
        loading: inventoryLoading,
        lastParams: inventoryLastParams,
    } = useGet<InventoryResponse>("/vendor/inventory", {
        autoRun: true,
    });

    // ============================================
    // EFFECTS
    // ============================================

    // Effect 1: Refetch when view mode changes
    useEffect(() => {
        getInventory({
            view_mode: states.viewMode,
            page: 1, // Reset to first page on view change
        });
    }, [states.viewMode]);

    // Effect 2: Refetch when filters change
    useEffect(() => {
        const filters: Record<string, any> = {};

        if (states.filterSKU) filters.sku = states.filterSKU;
        if (states.filterName) filters.name = states.filterName;
        if (states.filterCategory) filters.category = states.filterCategory;
        if (states.filterSubCategory) filters.sub_category = states.filterSubCategory;

        if (Object.keys(filters).length > 0) {
            getInventory(filters);
        }
    }, [
        states.filterSKU,
        states.filterName,
        states.filterCategory,
        states.filterSubCategory,
    ]);

    // ============================================
    // HANDLERS
    // ============================================

    const handleViewDiscrepancy = (record: InventoryRow) => {
        changeStatus({
            showDiscrepancyModal: true,
            selectedDiscrepancySKU: record.sku,
        });
    };

    const handleDiscrepancyAction = async (
        type: "missing" | "damaged" | "expired",
        action: string
    ) => {
        // API call to handle action
        // await api.post(`/inventory/discrepancy/action`, { sku, type, action });
        console.log(`Action: ${action} for ${type}`);
    };

    // ============================================
    // STATISTICS CARDS DATA
    // ============================================
    const summary = inventoryData?.summary;

    const statsCards = [
        {
            title: t("totalStock"),
            value: summary?.total_stock || 0,
            icon: <DatabaseOutlined />,
            color: "#1890ff",
        },
        {
            title: t("totalReserved"),
            value: summary?.total_reserved || 0,
            icon: <ShoppingCartOutlined />,
            color: "#faad14",
        },
        {
            title: t("itemsWithLowQuantity"),
            value: summary?.low_quantity_items || 0,
            icon: <AlertOutlined />,
            color: "#ff4d4f",
        },
        {
            title: t("totalDiscrepancies"),
            value: summary?.total_discrepancies || 0,
            icon: <WarningOutlined />,
            color: "#722ed1",
        },
    ];

    // ============================================
    // RENDER
    // ============================================
    return (
        <Fragment>
            {/* HEADER */}
            <Flex justify="space-between" align="flex-end">
                <Title level={4} style={{ margin: 0 }}>
                    {t("inventoryDashboard")}
                </Title>
            </Flex>

            <Divider style={{ margin: "12px 0" }} />

            {/* STATISTICS CARDS */}
            <Flex gap="middle" wrap="wrap" style={{ marginBottom: 24 }}>
                {statsCards.map((stat) => (
                    <Card
                        key={stat.title}
                        size="small"
                        style={{ width: 220, borderTop: `3px solid ${stat.color}` }}
                        bodyStyle={{ padding: "12px 16px" }}
                    >
                        <Statistic
                            title={stat.title}
                            value={stat.value}
                            prefix={stat.icon}
                            valueStyle={{ color: stat.color, fontSize: 24 }}
                        />
                    </Card>
                ))}
            </Flex>

            {/* FILTERS SECTION */}
            <Card size="small" title={t("filters")} style={{ marginBottom: 16 }}>
                <Flex gap="large" wrap="wrap" align="center">
                    <Filter
                        fetch={(val) => changeStatus({ filterSKU: val || undefined })}
                        placeholder={t("searchBySKU")}
                        style={{ width: 200 }}
                    />

                    <Filter
                        fetch={(val) => changeStatus({ filterName: val || undefined })}
                        placeholder={t("searchByName")}
                        style={{ width: 200 }}
                    />

                    <Filter
                        fetch={(val) => changeStatus({ filterCategory: val || undefined })}
                        placeholder={t("searchByCategory")}
                        style={{ width: 180 }}
                    />

                    <Filter
                        fetch={(val) => changeStatus({ filterSubCategory: val || undefined })}
                        placeholder={t("searchBySubCategory")}
                        style={{ width: 180 }}
                    />
                </Flex>
            </Card>

            {/* VIEW MODE TOGGLE */}
            <Flex justify="center" style={{ marginBottom: 16 }}>
                <Segmented
                    size="large"
                    value={states.viewMode}
                    onChange={(value) => changeStatus({ viewMode: value as "available" | "problematic" })}
                    options={[
                        {
                            label: (
                                <Space>
                                    <DatabaseOutlined />
                                    {t("availableStock")}
                                </Space>
                            ),
                            value: "available",
                        },
                        {
                            label: (
                                <Space>
                                    <WarningOutlined />
                                    {t("problematicStock")}
                                </Space>
                            ),
                            value: "problematic",
                        },
                    ]}
                />
            </Flex>

            {/* DATA TABLE */}
            <Table<InventoryRow>
                rowKey="id"
                columns={InventoryColumns({
                    onViewDiscrepancy: handleViewDiscrepancy,
                    viewMode: states.viewMode,
                    t,
                })}
                dataSource={inventoryData?.data || []}
                loading={inventoryLoading}
                pagination={{
                    total: inventoryData?.meta?.total || 0,
                    current: Number(inventoryLastParams?.page) || 1,
                    pageSize: Number(inventoryLastParams?.limit) || 10,
                    onChange: (page, pageSize) => {
                        getInventory({
                            page,
                            limit: pageSize,
                        });
                    },
                }}
                scroll={{ x: "max-content" }}
                bordered
                size="middle"
            />

            {/* DISCREPANCY MODAL */}
            {states.showDiscrepancyModal && (
                <DiscrepancyModal
                    open={states.showDiscrepancyModal}
                    sku={states.selectedDiscrepancySKU}
                    itemName={
                        inventoryData?.data.find(
                            (item) => item.sku === states.selectedDiscrepancySKU
                        )?.item_name || ""
                    }
                    onClose={() =>
                        changeStatus({
                            showDiscrepancyModal: false,
                            selectedDiscrepancySKU: null,
                        })
                    }
                    onAction={handleDiscrepancyAction}
                    refreshData={() => getInventory()}
                />
            )}
        </Fragment>
    );
}