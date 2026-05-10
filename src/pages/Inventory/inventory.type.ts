import { TFunction } from "i18next";

// ─── Main State ─────────────────────────────────────────────
export interface MainComponentType {
  viewMode: "available" | "problematic";
  showDiscrepancyModal: boolean;
  selectedSKU: string | null;
  selectedItemName: string;
}

// ─── Row Types ──────────────────────────────────────────────
export interface InventoryRow {
  id: string;
  sku: string;
  item_name: string;
  bin: string;
  category: string;
  sub_category: string;
  available_QTY: number;
  reserved: number;
  discrepancy: number;
  intransit_QTY: number;
}

export interface DiscrepancyRow {
  type: "missing" | "damaged" | "expired";
  sku: string;
  item_name: string;
  bin: string;
  category: string;
  sub_category: string;
  qty: number;
  created_at: string;
}

// ─── API Response ───────────────────────────────────────────
type InventoryMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type InventoryResponse = {
  statusCode: number;
  message: string;
  data: InventoryRow[];
  meta: InventoryMeta;
};

// ✅ إضافة DiscrepancyResponse
export type DiscrepancyResponse = {
  statusCode: number;
  message: string;
  data: DiscrepancyRow[];
};

// ─── Props for Columns ────────────────────────────────────
export interface InventoryColumnsProps {
  onViewDiscrepancy: (record: InventoryRow) => void;
  viewMode: "available" | "problematic";
  t: TFunction;
}

// ─── Props for Modal ────────────────────────────────────────
export interface DiscrepancyModalProps {
  open: boolean;
  sku: string | null;
  itemName: string;
  onClose: () => void;
  refreshList: () => void;
  t: TFunction;
}
