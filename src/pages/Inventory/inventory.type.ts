import { TFunction } from "i18next";

// ─── Main State ─────────────────────────────────────────────
export interface InventoryState {
  search: string;
  stockStatus: "all" | "in_stock" | "low_stock" | "out_of_stock";
}

// ─── Row Types ──────────────────────────────────────────────
export interface InventoryFulfillment {
  quantity_on_hand: string;
  quantity_reserved: string;
  quantity_available: string;
  last_update: string;
}

export interface InventoryRow {
  id: string;
  barcode: string;
  name: string;
  extra_feature: Record<string, string>;
  sku_number: string;
  inventoryFulfillment: InventoryFulfillment;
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

// ─── API Responses ──────────────────────────────────────────
export type InventoryResponse = {
  statusCode: number;
  message: string;
  data: InventoryRow[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type DiscrepancyResponse = {
  statusCode: number;
  message: string;
  data: DiscrepancyRow[];
};

// ─── Column Props ────────────────────────────────────────────
export interface InventoryColumnsProps {
  t: TFunction;
}

// ─── Modal Props ─────────────────────────────────────────────
export interface DiscrepancyModalProps {
  open: boolean;
  sku: string | null;
  itemName: string;
  onClose: () => void;
  refreshList: () => void;
  t: TFunction;
}
