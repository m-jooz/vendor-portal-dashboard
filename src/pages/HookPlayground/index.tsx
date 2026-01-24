import React, { useReducer } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Flex,
  Input,
  message,
  Row,
  Select,
  Space,
  Typography,
} from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useGet } from "@/hooks/axios/use-get";
import { usePatch } from "@/hooks/axios/use-patch";
import { usePost } from "@/hooks/axios/use-post";
import { usePut } from "@/hooks/axios/use-put";
import { useDelete } from "@/hooks/axios/use-delete";

const { Text } = Typography;
type HttpMethod = "GET" | "PUT" | "PATCH" | "POST" | "DELETE";
type ParamRow = { key: string; value: string };
type HeaderRow = { key: string; value: string };

interface StateType {
  url: string;
  httpMethod: HttpMethod;
  body: string;
  error: any;
  result: any;
  params: ParamRow[];
  headers: HeaderRow[];
}

const initialState: StateType = {
  url: "https://jsonplaceholder.typicode.com/todos/1",
  httpMethod: "GET",
  body: "",
  error: null,
  result: null,
  params: [],
  headers: [],
};

const HookPlayground = () => {
  const [states, changeStatus] = useReducer(
    (currentVal: StateType, newVal: Partial<StateType>): StateType => ({
      ...currentVal,
      ...newVal,
    }),
    initialState
  );

  const headersObj = states.headers.reduce(
    (acc, h) => {
      if (h.key.trim()) acc[h.key.trim()] = h.value;
      return acc;
    },
    {} as Record<string, string>
  );

  const { request: getRequest } = useGet(states.url, { autoRun: false }, headersObj);
  const { request: patchRequest } = usePatch(states.url, { autoRun: false }, headersObj);
  const { request: postRequest } = usePost(states.url, { autoRun: false }, headersObj);
  const { request: putRequest } = usePut(states.url, { autoRun: false }, headersObj);
  const { request: deleteRequest } = useDelete(states.url, { autoRun: false }, headersObj);

  const addParam = () => {
    changeStatus({ params: [...states.params, { key: "", value: "" }] });
  };

  const updateParam = (index: number, field: keyof ParamRow, value: string) => {
    const updated = [...states.params];
    if (!updated[index]) return;

    updated[index] = { ...updated[index], [field]: value };
    changeStatus({ params: updated });
  };

  const removeParam = (index: number) => {
    changeStatus({ params: states.params.filter((_, i) => i !== index) });
  };

  const addHeader = () => {
    changeStatus({ headers: [...states.headers, { key: "", value: "" }] });
  };

  const removeHeader = (index: number) => {
    changeStatus({ headers: states.headers.filter((_, i) => i !== index) });
  };

  const updateHeader = (index: number, field: keyof HeaderRow, value: string) => {
    const updated = [...states.headers];
    if (!updated[index]) return;

    updated[index] = { ...updated[index], [field]: value };
    changeStatus({ headers: updated });
  };

  const sendRequest = async () => {
    if (!states.url?.trim()) {
      message.error("url is empty");
      return;
    }

    const paramsObj = states.params.reduce(
      (acc, p) => {
        if (p.key.trim()) acc[p.key.trim()] = p.value;
        return acc;
      },
      {} as Record<string, any>
    );

    let bodyObj: any = undefined;
    if (states.body?.trim()) {
      try {
        bodyObj = JSON.parse(states.body);
      } catch {
        message.error("Body must be valid JSON");
        return;
      }
    }

    try {
      let res: any;
      switch (states.httpMethod) {
        case "GET":
          res = await getRequest(paramsObj);
          break;
        case "POST":
          res = await postRequest(bodyObj, paramsObj);
          break;
        case "PUT":
          res = await putRequest(bodyObj, paramsObj);
          break;
        case "PATCH":
          res = await patchRequest(bodyObj, paramsObj);
          break;
        case "DELETE":
          res = await deleteRequest(paramsObj);
          break;
      }

      changeStatus({ result: res, error: null });

      message.success(`${states.httpMethod} Success ✅`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Request Failed";
      changeStatus({ error: msg, result: null });

      message.error(`${states.httpMethod} Failed ❌`);
    }
  };

  return (
    <>
      <Typography.Title level={3}>Hooks Testing</Typography.Title>

      <Space direction="vertical" size={4}>
        <span>
          Configure an <Text type="success">API request</Text> by setting the
          <Text type="secondary"> URL, HTTP method, parameters, headers</Text>, and
          <Text type="warning"> body</Text>.
        </span>

        <span>
          Send the <Text type="success">request</Text> and view the
          <Text type="danger"> response data, status, and errors</Text>.
        </span>
      </Space>
      <Divider />
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={12}>
          <Card
            title="Request Data"
            style={{ height: "100%" }}
            bodyStyle={{ maxHeight: "70vh", overflow: "auto" }}
            bordered
          >
            <Space direction="vertical" style={{ width: "100%" }}>
              <Text type="secondary">API URL</Text>
              <Input
                value={states.url}
                placeholder="https://galinaexpress.com/endpoint"
                type="url"
                onChange={(e) => changeStatus({ url: e.target.value })}
                allowClear
              />
            </Space>

            <Space direction="vertical" style={{ width: "100%" }}>
              <Text type="secondary">HTTP Method</Text>

              <Space>
                <Select<HttpMethod>
                  value={states.httpMethod}
                  defaultValue="GET"
                  onChange={(value) => changeStatus({ httpMethod: value })}
                  style={{ width: 140 }}
                  options={[
                    { value: "GET", label: "GET" },
                    { value: "POST", label: "POST" },
                    { value: "PUT", label: "PUT" },
                    { value: "PATCH", label: "PATCH" },
                    { value: "DELETE", label: "DELETE" },
                  ]}
                />

                <Button type="primary" onClick={sendRequest}>
                  Send Request
                </Button>
              </Space>
            </Space>

            <Space direction="vertical" style={{ width: "100%" }}>
              <Text type="secondary">Query Parameters</Text>

              {states.params.map((param, index) => (
                <Space key={index}>
                  <Input
                    placeholder="Key"
                    value={param.key}
                    onChange={(e) => updateParam(index, "key", e.target.value)}
                  />
                  <Input
                    placeholder="Value"
                    value={param.value}
                    onChange={(e) => updateParam(index, "value", e.target.value)}
                  />
                  {states.params.length > 1 && (
                    <Button icon={<DeleteOutlined />} danger onClick={() => removeParam(index)} />
                  )}
                </Space>
              ))}

              <Button icon={<PlusOutlined />} onClick={addParam}>
                Add Parameter
              </Button>
            </Space>

            <Space direction="vertical" style={{ width: "100%" }}>
              <Text type="secondary">Headers</Text>

              {states.headers.map((h, index) => (
                <Space key={index} style={{ width: "100%" }}>
                  <Input
                    placeholder="Header key (ex: Authorization)"
                    value={h.key}
                    onChange={(e) => updateHeader(index, "key", e.target.value)}
                  />
                  <Input
                    placeholder="Header value (ex: Bearer token...)"
                    value={h.value}
                    onChange={(e) => updateHeader(index, "value", e.target.value)}
                  />

                  {states.headers.length > 1 && (
                    <Button danger icon={<DeleteOutlined />} onClick={() => removeHeader(index)} />
                  )}
                </Space>
              ))}

              <Button icon={<PlusOutlined />} onClick={addHeader}>
                Add Header
              </Button>
            </Space>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Text type="secondary">Body (JSON)</Text>
              <Input.TextArea
                value={states.body}
                onChange={(e) => changeStatus({ body: e.target.value })}
                rows={6}
                placeholder='{"title":"test","body":"hello","userId":1}'
              />
            </Space>
          </Card>
        </Col>
        <Col xs={12} lg={12}>
          <Card title="Result & Info" bordered>
            <Flex vertical flex={1} gap={12}>
              {states.error && (
                <Alert
                  type="error"
                  showIcon
                  message="Error"
                  description={
                    <Typography.Paragraph copyable>{String(states.error)}</Typography.Paragraph>
                  }
                />
              )}

              <Text type="secondary">Last success result:</Text>

              <Typography.Text code>
                {states.result ? JSON.stringify(states.result, null, 2) : "No data yet"}
              </Typography.Text>
            </Flex>
          </Card>
        </Col>
      </Row>
    </>
  );
};
export default HookPlayground;
