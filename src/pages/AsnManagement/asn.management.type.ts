import dayjs from "dayjs";

// ─── View / Detail types ─────────────────────────────────────────────────────

export type AsnItemExtraFeature = {
  size?: string;
  color?: string;
  storage?: string;
};

export type AsnFmItem = {
  id: string;
  createdAt: string;
  boxId: string;
  barcode: string;
  name: string;
  categoryId: string;
  subCategoryId: string;
  quantity: string;
  skuNumber: string;
  extraFeature: AsnItemExtraFeature;
  received_quantity: string;
  discrepancy_quantity: string;
  category: { id: string; name: string };
  subCategory: { id: string; name: string };
  discrepancy: [
    {
      id: string;
      created_at: string;
      asnItemId: string;
      quantity: string;
      type: string;
      status: string;
      comment: string;
    },
  ];
};

export type AsnFmBox = {
  id: string;
  asnFmId: string;
  boxName: string;
  status: string;
  barcode: string;
  labelPrintedCount: string;
  createdAt: string;
  updateAt: string;
  asnFmItems: AsnFmItem[];
};

export type AsnDetail = {
  id: string;
  asn_number: string;
  supplier_id: string;
  box_qty: string;
  sku_count: string;
  sku_qty: string;
  status: string;
  in_transit_at: string | null;
  created_at: string;
  update_at: string;
  manifest_printed_count: string;
  asnFmBoxes: AsnFmBox[];
  asn_file_fm: unknown[];
  supplier: { id: string; name: string };
};

export type AsnDetailResponse = {
  statusCode: number;
  message: string;
  data: AsnDetail;
};

// ─── List types ──────────────────────────────────────────────────────────────

export type AsnManagementRow = {
  id: string;
  asn_number: string;
  box_qty: number;
  sku_qty: number;
  sku_count: number;
  status: "created | pending" | "in_transit" | "partly_received" | "rejected";
  in_transit_date: string | null;
  created_at: string;
  received_date: string | null;
  manifest_printed_count: number;
};

export type AsnManagementState = {
  asnDrawerOpen: boolean;
  viewAsnId: string | null;
  viewAsnNeedsRefresh: boolean;
  printManifestRecord: AsnManagementRow | null;
  driverName: string;
  statusFilter: string | undefined;
  searchTerm: string;
  inTransitDateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null];
};

export type AsnManagementResponse = {
  statusCode: number;
  message: string;
  data: AsnManagementRow[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};
