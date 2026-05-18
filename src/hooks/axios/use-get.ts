import { useEffect, useRef, useState } from "react";
import { axiosInstance } from "@/configs/axios";
import notificationMessage from "@/function/notificationMessage";
import { AxiosError } from "axios";

type GetParams = {
  id?: string;
  autoRun?: boolean;
  [key: string]: unknown;
};
export const useGet = <T = unknown>(
  url: string,
  params: GetParams = { autoRun: false },
  headers: Record<string, string> = {}
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const lastParams = useRef<GetParams>(params);

  const request = async (queryParams: GetParams = lastParams.current) => {
    let setUrl = url;
    if (queryParams?.id) {
      setUrl = `${url}/${queryParams.id}`;
    }

    const mergeQueryParams = {
      ...lastParams.current,
      ...queryParams,
    };

    delete mergeQueryParams.autoRun;

    try {
      setLoading(true);
      const response = await axiosInstance.get(setUrl, {
        params: mergeQueryParams,
        headers,
      });
      setData(response.data);
      // we should add set error null because some time in search or remote select we will filter when the filter will have error setError(haveSomeError)
      // after search again and have data should the state it will be null.
      setError(null);
      lastParams.current = mergeQueryParams;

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
    lastParams: lastParams.current,
  };
};
