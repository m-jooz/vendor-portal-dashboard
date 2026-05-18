import { axiosInstance } from "@/configs/axios";
import notificationMessage from "@/function/notificationMessage";

export type EntityType = "asn" | "box" | "item";

export interface ChangeStatusPayload {
  entity_type: EntityType;
  entity_id: string;
  new_status: string;
  comment?: string;
}

export const changeStatus = async (payload: ChangeStatusPayload): Promise<void> => {
  try {
    await axiosInstance.patch("/asn/change-status", {
      entity_type: payload.entity_type,
      entity_id: payload.entity_id,
      new_status: payload.new_status,
      comment: payload.comment ?? "",
    });
  } catch (err: any) {
    const msg = err?.response?.data?.message;
    if (msg) {
      notificationMessage({ message: msg, type: "error" });
    }
    throw err;
  }
};
