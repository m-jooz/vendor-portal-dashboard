import React, { useState, useEffect, useRef } from "react";
import { Select, Spin, Empty, Form, Divider, Space, Input, Button, InputRef } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import debounceInput from "@/function/debounceInput";
import { useGet } from "@/hooks/axios/use-get";
import { usePost } from "@/hooks/axios/use-post";
import { useTranslation } from "react-i18next";
import type { LabeledValue } from "antd/es/select";

/**
 * RemoteSelectForm is a React component that renders a form-integrated remote select input.
 * It supports dynamic fetching, validation rules, and custom dropdown rendering.
 *
 * @component
 *
 * @param {Object} props - Component props.
 * @param {string} props.labelForm - Label displayed in the `<Form.Item>`.
 * @param {string} props.nameForm - Name used as the field key in the form.
 * @param {string} [props.placeholder] - Placeholder text for the select input.
 * @param {boolean} [props.disabled] - If true, disables the select input.
 * @param {string} [props.className] - Additional CSS classes to apply to the select.
 * @param {boolean} [props.rtl] - If true, renders the select input in right-to-left layout.
 * @param {string} props.endpoint - API endpoint to fetch select options from.
 * @param {string} [props.mode] - Select mode (`'multiple'`, `'tags'`, etc.).
 * @param {Function} [props.optionText=(element)=>{}] - Key used for the display label in each option.
 * @param {Function} [props.optionValue=(element)=>{}] - Key used for the value in each option.
 * @param {Array} [props.exclude] - Values to exclude from the options list.
 * @param {Function} [props.onValueChange] - Callback when a value is selected or changed.
 * @param {boolean} [props.allowClear] - If true, allows the user to clear the selection.
 * @param {string|number} [props.valueOption] - A direct value to pass to `<Option value={...}>`.
 * @param {string} [props.labelOption] - Label to display for a custom option.
 * @param {boolean} [props.filterFromServer=false] - Whether to filter options server-side.
 * @param {Object} [props.query] - Optional query parameters for the API call.
 * @param {any} [props.dependency] - Dependency that triggers re-fetching when changed.
 * @param {Array} [props.rules=[]] - Validation rules for the form field (e.g., required).
 * @param {boolean} [props.dropdownRender=false] - If true, renders a custom dropdown with an add-new-item feature.
 * @param {string} [props.endPointDropDown=''] - Endpoint used when submitting a new item from the dropdown.
 * @param {string} [props.bodyNameDropDown='name'] - Key used in the body payload when posting new dropdown items.
 *
 * @returns {JSX.Element} The rendered RemoteSelectForm component inside a Form.Item.
 */

interface RemoteSelectFormProps {
  labelForm: string;
  nameForm: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  rtl?: boolean;
  endpoint: string;
  mode?: "multiple" | "tags";
  optionText?: (item: any) => string;
  optionValue?: (item: any) => string | number;
  exclude?: Array<string | number>;
  onValueChange?: (data: {
    key?: string | number | (string | number)[];
    object: LabeledValue | LabeledValue[] | undefined;

    objectLabel?: any;
  }) => void;
  allowClear?: boolean;
  valueOption: string;
  labelOption: string;
  filterFromServer?: boolean;
  query?: Record<string, any>;
  dependency?: any[];
  rules?: Array<any>;
  dropdownRender?: boolean;
  endPointDropDown?: string;
  bodyNameDropDown?: string;
}

const RemoteSelectForm = ({
  labelForm, //Label for <Form.Item />
  nameForm, //Name for <Form.Item />
  placeholder,
  disabled,
  className,
  rtl,
  endpoint,
  mode,
  optionText,
  optionValue,
  exclude,
  onValueChange, //onChange function
  allowClear,
  valueOption, //Pass specific value for <Option value='ID'></Option>
  labelOption, // pass just label for <Option>{ label }</Option>
  filterFromServer,
  query, //* we using query while we need some params. depend backend developer.
  dependency, //* we need while we want re fetch and rebuilding UI
  rules = [],
  dropdownRender = false,
  endPointDropDown = "",
  bodyNameDropDown = "name",
}: RemoteSelectFormProps) => {
  type OptionType = { label: React.ReactNode; value: string | number };

  const { t } = useTranslation();
  const [data, setData] = useState<OptionType[]>([]);
  const [apiData, setApiData] = useState<any[]>([]);

  const [newItem, setNewItem] = useState("");
  const inputRef = useRef<InputRef | null>(null);

  const { request, error, loading } = useGet(endpoint, {
    offset: 0,
    limit: 100,
  });

  const { request: createNew, loading: createLoading } = usePost(endPointDropDown);

  const onChange = (selected?: LabeledValue | LabeledValue[]) => {
    if (!selected) {
      onValueChange?.({
        object: undefined,
        objectLabel: undefined,
      });
      return;
    }
    try {
      // single
      if (!Array.isArray(selected)) {
        const key = selected?.value;
        const objectLabel = apiData.find((d) => d[valueOption] == key);

        onValueChange?.({ key, object: selected, objectLabel });
        return;
      }

      // multiple
      const keys = selected.map((s) => s.value);
      const objectLabel = apiData.filter((d) => keys.includes(d[valueOption]));

      onValueChange?.({ key: keys, object: selected, objectLabel });
    } catch {}
  };

  const onSearch = (searchQuery: string) => {
    loadData(searchQuery);
  };

  const loadData = async (searchQuery?: string) => {
    try {
      const res = await request({
        limit: 100,
        offset: 0,
        search: searchQuery,
        ...query,
      });

      const array = Array.isArray(res) ? res : [];

      const filtered = exclude
        ? array.filter((item) => !exclude.includes(item[valueOption]))
        : array;

      const options = filtered.map((element) => ({
        label: typeof optionText === "function" ? optionText(element) : element[labelOption],
        value: typeof optionValue === "function" ? optionValue(element) : element[valueOption],
      }));

      setData(options);
      setApiData(filtered);
    } catch {
      setData([]);
      setApiData([]);
    }
  };

  const onSearchDebounce = debounceInput(onSearch);

  const addItem = () => {
    const val = newItem.trim();
    if (!val) return;

    setNewItem("");
    createNew({ [bodyNameDropDown]: val }).then(() => {
      loadData();
      inputRef.current?.focus();
    });
  };

  useEffect(() => {
    if (endpoint) {
      loadData();
    }
  }, [endpoint, ...(dependency ?? [])]);

  return (
    <Form.Item name={nameForm} label={labelForm} rules={rules}>
      <Select
        {...(allowClear !== undefined ? { allowClear } : {})}
        {...(mode ? { mode } : {})}
        labelInValue
        {...(disabled !== undefined ? { disabled } : {})}
        notFoundContent={
          loading ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        }
        filterOption={
          !filterFromServer
            ? (input, option) => {
                const label = (option as any)?.label;
                return typeof label === "string"
                  ? label.toLowerCase().includes(input.toLowerCase())
                  : false;
              }
            : false
        }
        {...(filterFromServer ? { onSearch: onSearchDebounce } : {})}
        onChange={onChange}
        style={{ width: "100%" }}
        {...(placeholder ? { placeholder } : {})}
        {...(className ? { className } : {})}
        {...(dropdownRender
          ? {
              dropdownRender: (menu: React.ReactElement) => (
                <>
                  {menu}
                  <Divider style={{ margin: "8px 0" }} />
                  <Space style={{ padding: "0 8px 4px" }}>
                    <Input
                      placeholder={t("pleaseEnter")}
                      ref={inputRef}
                      value={newItem}
                      onChange={(e) => setNewItem(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                    <Button
                      type="text"
                      icon={<PlusOutlined />}
                      loading={createLoading}
                      onClick={addItem}
                    >
                      Add item
                    </Button>
                  </Space>
                </>
              ),
            }
          : {})}
      >
        {data.map((val) => (
          <Select.Option
            key={val.value}
            value={val.value}
            style={{ fontFamily: rtl ? "kurdishFont" : undefined }}
          >
            {val.label}
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
  );
};

export default RemoteSelectForm;
