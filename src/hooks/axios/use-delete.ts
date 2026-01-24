import { useEffect, useState } from "react";
import { axiosInstance } from "@/configs/axios";
import notificationMessage from "@/function/notificationMessage";
import { useTranslation } from "react-i18next";
import { AxiosError } from "axios";
type DeleteParams = {
  id?: string | number;
  autoRun?: boolean;
  showDefaultMessage?: boolean;
};
export const useDelete = (
  url: string,
  params: DeleteParams = { autoRun: false, showDefaultMessage: true },
  headers: Record<string, string> = {}
) => {
  const { t } = useTranslation();
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const request = async (queryParams: DeleteParams = params) => {
    let setUrl = url;
    if (queryParams?.id) {
      setUrl = `${url}/${queryParams.id}`;
    }

    try {
      setLoading(true);
      const response = await axiosInstance.delete(setUrl, {
        params: queryParams,
        headers,
      });
      setData(response.data);
      if (queryParams?.showDefaultMessage) {
        notificationMessage({
          message: t("deletedSuccessfully"),
        });
      }
      return response.data;
    } catch (err) {
      setError(err);
      if (err instanceof AxiosError) {
        const data = err.response?.data;

        if (typeof data === "object" && data !== null && "message" in data) {
          if (typeof data?.message == "string") {
            notificationMessage({
              message: data.message,
              type: "error",
            });
          }
        }
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.autoRun) {
      request();
    }
  }, []);

  return {
    data,
    setData,
    loading,
    error,
    request,
  };
};
