import { Button, Flex, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { BASE_KEYS, ValidationResult } from "./upload.asn.types";

const { Text } = Typography;

interface Props {
  data: any[];
  validation: ValidationResult;
  onSave: (data: any[]) => void;
  loading: boolean;
}

export const ASNPreviewTable = ({ data, validation, onSave, loading }: Props) => {
  const buildColumns = (): ColumnsType<any> => {
    if (!data.length) return [];

    const cols: ColumnsType<any> = Object.keys(data[0]).map((key) => {
      const isBase = (BASE_KEYS as readonly string[]).includes(key);
      const isAttr = key.startsWith("Attribute Name") || key.startsWith("Attribute Value");
      const isUnknown = !isBase && !isAttr;

      return {
        title: key,
        dataIndex: key,
        key,
        width: 180,
        ...(key === "SKU Number" ? { fixed: "left" as const } : {}),
        render: (val: any) => (
          <span
            style={{
              color: isUnknown ? "#f5222d" : isAttr ? "#1890ff" : "inherit",
              fontWeight: isUnknown ? "bold" : "normal",
            }}
          >
            {val || "-"}
          </span>
        ),
      };
    });

    cols.push({
      title: "Status / Errors",
      key: "status",
      fixed: "right" as const,
      width: 250,
      render: (_: any, __: any, index: number) => {
        const errs = validation?.errors?.[index];
        if (errs?.length) {
          return (
            <Flex vertical gap={2}>
              {errs.map((err, i) => (
                <Text key={i} type="danger" style={{ fontSize: 11, lineHeight: 1.2 }}>
                  • {err}
                </Text>
              ))}
            </Flex>
          );
        }
        return <Tag color="success">Ready to Sync</Tag>;
      },
    });

    return cols;
  };

  return (
    <div
      style={{
        background: "#fff",
        padding: 16,
        borderRadius: 8,
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      }}
    >
      <Table
        dataSource={data}
        columns={buildColumns()}
        scroll={{ x: "max-content", y: 450 }}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        bordered
        size="small"
        rowClassName={(_, index) => (validation?.errors?.[index] ? "asn-error-row" : "")}
      />

      <style>{`.asn-error-row td { background-color: #fff1f0 !important; }`}</style>

      <Flex justify="end" align="center" gap={16} style={{ marginTop: 20 }}>
        {!validation?.isValid && (
          <Text type="danger" strong>
            Cannot save: Please fix the highlighted errors in your file.
          </Text>
        )}
        <Button
          type="primary"
          size="large"
          disabled={!validation?.isValid}
          loading={loading}
          onClick={() => onSave(data)}
          style={{ paddingInline: 40, height: 45, fontWeight: "bold" }}
        >
          Confirm & Save to System
        </Button>
      </Flex>
    </div>
  );
};
