import { TFunction } from "i18next";

// ─── Main State ─────────────────────────────────────────────
export interface ProfileState {
  mode: "view" | "edit";
  showPasswordModal: boolean;
  loading: boolean;
}
// ─── Category API Response ─────────────────────────────────
export interface CategoryItem {
  id: string;
  created_at: string;
  supplier_id: string;
  category_id: string;
  category: {
    id: string;
    created_at: string;
    name: string;
    description: string | null;
    is_active: boolean;
    subCategories: SubCategoryItem[];
  };
}

export interface SubCategoryItem {
  id: string;
  created_at: string;
  category_id: string;
  name: string;
  description: string | null;
}

export interface CategoriesResponse {
  statusCode: number;
  message: string;
  data: CategoryItem[];
}

// ─── Vendor Data ────────────────────────────────────────────
export interface VendorProfileType {
  id: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  website?: string;
  business_type: string;

  tax_number?: string;
  address: {
    title: string;
    country: string;
    city: string;
    street: string;
    building: string;
    postal_code?: string;
  };
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

// ─── API Response ───────────────────────────────────────────
export interface ProfileResponse {
  statusCode: number;
  message: string;
  data: VendorProfileType;
}

// ─── Form Values ────────────────────────────────────────────
export interface ProfileFormValues {
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  website?: string;
  business_type: string;
  tax_number?: string;
  address_title: string;
  country: string;
  city: string;
  street: string;
  building: string;
  postal_code?: string;
}

// ─── Password Change ────────────────────────────────────────
export interface PasswordFormValues {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// ─── Props ──────────────────────────────────────────────────
export interface ProfileCardProps {
  title: string;
  children: React.ReactNode;
  extra?: React.ReactNode;
}
