import { useEffect, useReducer, useRef } from "react";
import { useTranslation } from "react-i18next";
import * as XLSX from "xlsx";
import { Button, Card, Divider, Flex, Space, Typography, message, theme } from "antd";
import {
  CheckCircleFilled,
  DeleteOutlined,
  DownloadOutlined,
  FileExcelOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import DrawerDirection from "@/components/drawer/DrawerDirection";
import { generateDynamicTemplate } from "./excelService";
import { useGet } from "@/hooks/axios/use-get";
import { usePost } from "@/hooks/axios/use-post";
import type {
  ApiResponse,
  ASNRow,
  CategoryMap,
  UploadCategory,
  ValidationResult,
} from "./upload.asn.types";
import { validateASNData } from "./asnValidator";
import { ASNPreviewTable } from "./ASNPreviewTable";
import { countUniqueSKUs, processFinalData } from "./asn.services";

const { Title, Text } = Typography;

const REQUIRED_HEADERS = [
  "SKU Number",
  "Item Barcode",
  "Product Name",
  "Quantity Units",
  "Category",
  "Sub Category",
];

type State = {
  rawData: ASNRow[];
  validation: ValidationResult | null;
  fileName: string | null;
};

const initialState: State = { rawData: [], validation: null, fileName: null };

type Props = { open: boolean; onClose: () => void; onSuccess?: () => void };

export default function UploadAsnDrawer({ open, onClose, onSuccess }: Props) {
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [state, setState] = useReducer(
    (current: State, next: Partial<State>): State => ({ ...current, ...next }),
    initialState
  );

  const {
    request: getCategories,
    data: categoriesRaw,
    loading: categoriesLoading,
  } = useGet("/categories/by-supplier", { autoRun: false });

  const { request: addAsn, loading: addAsnLoading } = usePost("/asn/upload", { autoRun: false });

  const categoriesArray: UploadCategory[] = (() => {
    const res = categoriesRaw as ApiResponse | undefined;
    if (!res) return [];
    if (Array.isArray(res.data)) return res.data as UploadCategory[];
    return Object.entries(res.data as CategoryMap).map(([name, subs]) => ({
      id: name,
      name,
      sub_categories: subs.map((sub) => ({ id: sub, name: sub })),
    }));
  })();

  const categoryMap: CategoryMap = categoriesArray.reduce((acc, cat) => {
    if (cat.name) acc[cat.name] = cat.sub_categories?.map((s) => s.name) ?? [];
    return acc;
  }, {} as CategoryMap);

  useEffect(() => {
    if (!open) return;
    void getCategories().catch(() => {});
  }, [open]);

  const handleDownload = async () => {
    let map = categoryMap;

    if (!Object.keys(map).length) {
      try {
        const fetched = (await getCategories()) as ApiResponse;
        map = Array.isArray(fetched?.data)
          ? (fetched.data as UploadCategory[]).reduce((acc, c) => {
              if (c.name) acc[c.name] = c.sub_categories?.map((s) => s.name) ?? [];
              return acc;
            }, {} as CategoryMap)
          : ((fetched?.data as CategoryMap) ?? {});
      } catch {
        return;
      }
    }

    if (!Object.keys(map).length) {
      message.error("No categories found");
      return;
    }

    await generateDynamicTemplate(map).catch(() => {});
  };

  const handleFile = (file: File) => {
    if (!file.name.toLowerCase().match(/\.xlsx?$/)) {
      message.error(t("Support for Excel files (.xlsx, .xls)"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      message.error(t("File is too large"));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result;
      if (!arrayBuffer) return;

      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        message.error("File is empty or invalid");
        return;
      }

      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) return;

      const headerRows = XLSX.utils.sheet_to_json<any[]>(worksheet, {
        header: 1,
        range: 0,
        blankrows: false,
      });
      const header = (headerRows?.[0] ?? []).map((v) => String(v ?? "").trim()).filter(Boolean);

      if (!header.length) {
        message.error(t("File is empty or invalid"));
        return;
      }

      const missing = REQUIRED_HEADERS.filter((h) => !header.includes(h));
      if (missing.length) {
        message.error(`${t("Missing columns")}: ${missing.join(", ")}`);
        return;
      }

      const duplicates = header.filter((h, i) => header.indexOf(h) !== i);
      if (duplicates.length) {
        message.error(`${t("Duplicated columns")}: ${[...new Set(duplicates)].join(", ")}`);
        return;
      }

      const data = XLSX.utils.sheet_to_json<ASNRow>(worksheet, { defval: "" });
      if (!data.length) {
        message.error(t("No rows found"));
        return;
      }

      setState({ rawData: data, validation: validateASNData(data, t), fileName: file.name });
    };
    reader.readAsArrayBuffer(file);
  };

  const resetUpload = () => {
    setState(initialState);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = async (dataToSave: any[]) => {
    if (!categoriesArray.length) {
      message.error("Categories not loaded yet. Please wait.");
      return;
    }

    const mapped = dataToSave.map((row) => {
      const cat = categoriesArray.find(
        (c) => c.name?.toLowerCase() === row["Category"]?.toString().trim().toLowerCase()
      );
      const sub = cat?.sub_categories?.find(
        (s) => s.name?.toLowerCase() === row["Sub Category"]?.toString().trim().toLowerCase()
      );
      return { ...row, categoryId: cat?.id, subCategoryId: sub?.id };
    });

    const missingCats = mapped.filter((r) => !r.categoryId);
    if (missingCats.length) {
      const unique = [...new Set(missingCats.map((r) => r.Category))];
      message.error(`${t("Missing or invalid categories in system")}: ${unique.join(", ")}`);
      return;
    }

    try {
      await addAsn({
        sku_count: countUniqueSKUs(mapped),
        rawItems: processFinalData(mapped),
      });
      message.success(t("ASN Created Successfully & Box Barcodes Generated"));
      onSuccess?.();
      onClose();
    } catch (err: any) {
      message.error(err?.response?.data?.message || t("Failed to save ASN"));
    }
  };

  return (
    <DrawerDirection
      title={null}
      onClose={onClose}
      open={open}
      width={state.rawData.length > 0 ? "85%" : 550}
    >
      <Flex vertical gap={20}>
        <Flex justify="space-between" align="center">
          <Flex vertical gap={0}>
            <Title level={3} style={{ margin: 0 }}>
              {t("uploadAsn")}
            </Title>
            <Text type="secondary">{t("uploadAsnDescription")}</Text>
          </Flex>
          <Button
            type="primary"
            ghost
            icon={<DownloadOutlined />}
            onClick={handleDownload}
            loading={categoriesLoading}
          >
            {t("downloadTemplate")}
          </Button>
        </Flex>

        <Divider style={{ margin: 0 }} />

        {state.rawData.length === 0 ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${token.colorBorder}`,
              borderRadius: token.borderRadiusLG,
              padding: "60px 40px",
              textAlign: "center",
              background: token.colorFillAlter,
              cursor: "pointer",
              transition: "all 0.3s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.borderColor = token.colorPrimary)}
            onMouseOut={(e) => (e.currentTarget.style.borderColor = token.colorBorder)}
          >
            <input
              type="file"
              ref={fileInputRef}
              hidden
              accept=".xlsx,.xls"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <InboxOutlined style={{ fontSize: 48, color: token.colorPrimary }} />
            <Title level={4} style={{ marginTop: 16 }}>
              {t("clickOrDragToUpload")}
            </Title>
            <Text type="secondary">{t("Support for Excel files (.xlsx, .xls)")}</Text>
          </div>
        ) : (
          <Card
            style={{
              background: token.colorSuccessBg,
              border: `1px solid ${token.colorSuccessBorder}`,
            }}
            styles={{ body: { padding: "12px 24px" } }}
          >
            <Flex justify="space-between" align="center">
              <Space size={12}>
                <FileExcelOutlined style={{ fontSize: 24, color: token.colorSuccess }} />
                <Flex vertical gap={0}>
                  <Text strong>{state.fileName}</Text>
                  <Text type="secondary">
                    {state.rawData.length} {t("items found")}
                  </Text>
                </Flex>
              </Space>
              <Button type="text" danger icon={<DeleteOutlined />} onClick={resetUpload}>
                {t("Remove")}
              </Button>
            </Flex>
          </Card>
        )}

        {state.rawData.length > 0 && (
          <div style={{ marginTop: 10 }}>
            <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
              <Title level={5} style={{ margin: 0 }}>
                {t("Data Preview")}
              </Title>
              {state.validation?.isValid && (
                <Space style={{ color: token.colorSuccess }}>
                  <CheckCircleFilled />
                  <Text type="success" strong>
                    {t("Data is valid and ready to sync")}
                  </Text>
                </Space>
              )}
            </Flex>
            <ASNPreviewTable
              data={state.rawData}
              validation={state.validation!}
              onSave={handleSave}
              loading={addAsnLoading}
            />
          </div>
        )}
      </Flex>
    </DrawerDirection>
  );
}
