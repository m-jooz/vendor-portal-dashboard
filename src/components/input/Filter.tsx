import { SearchOutlined } from "@ant-design/icons";
import { Input } from "antd";
import React from "react";
import debounce from "@/function/debounceInput";

/**
 * Filter is a lightweight search input component that triggers a fetch function on input change.
 *
 * @component
 *
 * @param {Object} props - Component props.
 * @param {Function} props.fetch - Callback function triggered with the search term (`{ search: string }`).
 * @param {Object} [props.style] - Optional inline styles to apply to the input element.
 * @param {string} [props.placeholder] - Optional placeholder text for the input field.
 *
 * @returns {JSX.Element} The rendered Filter component.
 */
type FilterProps = {
  fetch: (params: { search: string }) => void;
  style?: React.CSSProperties;
  placeholder?: string;
};

function Filter({ fetch, style, placeholder }: FilterProps) {
  const inputSearchFx = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      fetch({ search: e.target.value });
    },
    [fetch]
  );

  const processChange = React.useMemo(() => debounce(inputSearchFx), [inputSearchFx]);

  return (
    <Input
      style={{ width: "250px", ...style }}
      className="header-search"
      placeholder={placeholder}
      prefix={<SearchOutlined />}
      allowClear
      onChange={processChange}
    />
  );
}

export default Filter;
