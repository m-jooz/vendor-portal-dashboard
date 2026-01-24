import { useEffect, useState } from "react";
import { axiosInstance } from "@/configs/axios";
import notificationMessage from "@/function/notificationMessage";
import { useTranslation } from "react-i18next";
type PostParams = {
  id?: string | number;
  autoRun?: boolean;
  showDefaultMessage?: boolean;
  [key: string]: any;
};
export const usePost = (
  url: string,
  body?: any,
  params: PostParams = { autoRun: false, showDefaultMessage: true },
  headers: Record<string, string> = {}
) => {
  const { t } = useTranslation();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const request = async (
    bodyParams: any = body,
    queryParams: PostParams = params,
    headersParams: Record<string, string> = headers
  ) => {
    let setUrl = url;
    if (queryParams?.id) {
      setUrl = `${url}/${queryParams.id}`;
    }

    try {
      setLoading(true);
      const response = await axiosInstance.post(setUrl, bodyParams, {
        params: queryParams,
        headers: headersParams,
      });
      setData(response.data);
      if (queryParams.showDefaultMessage) {
        notificationMessage({
          message: t("addedSuccessfully"),
        });
      }
      return response.data;
    } catch (err: any) {
      setError(err);
      if (err?.response?.data?.message) {
        notificationMessage({
          message: err?.response?.data?.message,
          type: "error",
        });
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
