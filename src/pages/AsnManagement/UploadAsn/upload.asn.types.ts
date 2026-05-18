export const BASE_KEYS = [
  "SKU Number",
  "Item Barcode",
  "Product Name",
  "Box Name",
  "Quantity Units",
  "Category",
  "Sub Category",
] as const;

export interface CategoryMap {
  [categoryName: string]: string[];
}

export interface UploadCategory {
  id: string;
  name: string;
  sub_categories?: Array<{
    id: string;
    name: string;
  }>;
}

export interface ApiResponse {
  statusCode: number;
  message: string;
  data: CategoryMap | UploadCategory[];
}

export interface ASNRow {
  "SKU Number": string;
  "Item Barcode": string;
  "Product Name": string;
  "Box Name": string;
  "Quantity Units": number;
  Category: string;
  "Sub Category": string;
  attributes?: { name: string; value: string }[];
  [key: string]: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<number, string[]>;
}
