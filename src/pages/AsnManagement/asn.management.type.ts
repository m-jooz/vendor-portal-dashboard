import dayjs from "dayjs";

export type AsnManagementRow = {
  id: string;
  asn_number: string;
  box_quantity: number;
  sku_quantity: number;
  sku_count: number;
  status: "pending" | "in_transit" | "partly_received" | "rejected";
  in_transit_date: string | null;
  received_date: string | null;
};

export type AsnManagementState = {
  asnDrawerOpen: boolean;
  statusFilter: string | undefined;
  searchTerm: string;
  inTransitDateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null];
  receivedDateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null];
};

// ✅ إضافة Response
export type AsnManagementResponse = {
  statusCode: number;
  message: string;
  data: AsnManagementRow[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
};
