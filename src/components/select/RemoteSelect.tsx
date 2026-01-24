import React, { useState, useEffect } from "react";
import { Select, Spin, Empty } from "antd";
import debounceInput from "@/function/debounceInput";
import { useGet } from "@/hooks/axios/use-get";

/**
 * RemoteSelect is a reusable React component that fetches select options from a remote endpoint
 * and renders a searchable dropdown. Supports both client-side and server-side filtering.
 *
 * @component
 *
 * @param {Object} props - Component props.
 * @param {string} [props.placeholder] - Placeholder text displayed in the select input.
 * @param {boolean} [props.disabled] - Disables the select input if true.
 * @param {string} [props.className] - Additional CSS class names to apply to the select.
 * @param {boolean} [props.rtl] - If true, renders the select with right-to-left layout.
 * @param {string} props.endpoint - API endpoint to fetch the select options from.
 * @param {string} [props.mode] - Mode of the select input (e.g., `'multiple'`, `'tags'`, `'default'`).
 * @param {Function} [props.optionText=(element)=>{}] - The key name used for the label in each option.
 * @param {Function} [props.optionValue=(element)=>{}] - The key name used for the value in each option.
 * @param {Array} [props.exclude] - List of option values to exclude from the dropdown.
 * @param {Function} [props.onValueChange] - Callback function triggered when the selected value changes.
 * @param {boolean} [props.allowClear] - If true, shows a clear (reset) button.
 * @param {string|number} [props.valueOption] - Specific value to be passed directly to `<Option value={...}>`.
 * @param {string} [props.labelOption] - Label to display for the option when manually rendering one.
 * @param {boolean} [props.filterFromServer=false] - If true, filters options via API query; otherwise, filters client-side.
 * @param {Object} [props.style={}] - Inline styles for the select component.
 * @param {Object} [props.query] - Optional query parameters to pass to the fetch request.
 * @param {any} [props.dependency] - A value that triggers re-fetching options when changed (e.g., form field or state).
 *
 * @returns {JSX.Element} The rendered RemoteSelect component.
 */

interface RemoteSelectProps {
  endpoint: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  rtl?: boolean;
  mode?: "multiple" | "tags";
  optionText?: (item: any) => string;
  optionValue?: (item: any) => string | number;
  exclude?: Array<string | number>;
  onValueChange?: (data: { key?: string | number; object: any; objectLabel?: any }) => void;
  allowClear?: boolean;
  filterFromServer?: boolean;
  style?: React.CSSProperties;
  query?: Record<string, any>;
  dependency?: any[];
  valueOption: string;
  labelOption: string;
}

type OptionType = {
  label: string;
  value: string | number;
};
type labelInValueType =
  | {
      label: React.ReactNode;
      value: string | number;
    }
  | undefined;

const RemoteSelect: React.FC<RemoteSelectProps> = ({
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
  style = {},
  query, //* we using query while we need some params. depend backend developer.
  dependency = [], //* we need while we want re fetch and rebuilding UI
}) => {
  const [data, setData] = useState<OptionType[]>([]);
  const [apiData, setApiData] = useState<any[]>([]);
  const [value, setValue] = useState<labelInValueType>(undefined);

  const { request, error, loading } = useGet(endpoint, {
    limit: 100,
    offset: 0,
  });

  useEffect(() => {
    if (endpoint) {
      loadData();
    }
  }, [endpoint, ...dependency]);

  const onChange = (object: any) => {
    if (!object) {
      setValue(undefined);
      onValueChange?.({ object: undefined, objectLabel: undefined });
      return;
    }

    const selected = object as labelInValueType;
    setValue(selected);

    const key = selected?.value;
    const objectLabel = apiData.find((d) => d[valueOption] == key);

    if (key === undefined) {
      onValueChange?.({ object: selected, objectLabel });
    } else {
      onValueChange?.({ key, object: selected, objectLabel });
    }
  };

  const onSearch = React.useCallback(
    (searchQuery: string) => {
      loadData(searchQuery);
    },
    [query, endpoint, exclude, optionText, optionValue, valueOption, labelOption]
  );

  const loadData = async (searchQuery?: string) => {
    try {
      const res = await request({
        limit: 100,
        offset: 0,
        search: searchQuery,
        ...query,
      });

      // تأكيد أن النتيجة Array
      const array = Array.isArray(res) ? res : [];

      // تطبيق exclude بشكل صحيح
      const filtered = exclude
        ? array.filter((item) => !exclude.includes(item[valueOption]))
        : array;

      // بناء options
      const options: OptionType[] = filtered.map((element) => ({
        label: typeof optionText === "function" ? optionText(element) : element[labelOption],
        value: typeof optionValue === "function" ? optionValue(element) : element[valueOption],
      }));

      setApiData(filtered);
      setData(options);
    } catch (e) {
      setApiData([]);
      setData([]);
    }
  };

  const onSearchDebounce = React.useMemo(() => debounceInput(onSearch), [onSearch]);
  return (
    <Select
      {...(mode ? { mode } : {})}
      {...(allowClear !== undefined ? { allowClear } : {})}
      showSearch
      labelInValue
      {...(disabled !== undefined ? { disabled } : {})}
      {...(value !== undefined ? { value } : {})}
      notFoundContent={
        loading ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      }
      filterOption={
        !filterFromServer
          ? (input, option) => {
              const label = option?.label;
              return typeof label === "string"
                ? label.toLowerCase().includes(input.toLowerCase())
                : false;
            }
          : false
      }
      {...(filterFromServer ? { onSearch: onSearchDebounce } : {})}
      onChange={onChange}
      style={{
        width: "100%",
        ...style,
      }}
      placeholder={placeholder || ""}
      {...(className ? { className } : {})}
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
  );
};

export default RemoteSelect;
