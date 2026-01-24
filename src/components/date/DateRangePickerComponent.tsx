import { DatePicker } from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

/**
 * A reusable Ant Design RangePicker component with optional preset ranges and onChange handler.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {boolean} [props.allowClear=true] - Whether the input can be cleared.
 * @param {Array<{label: string, value: [dayjs.Dayjs, dayjs.Dayjs]}>} [props.presets=[]] - Optional preset date ranges.
 * @param {function([dayjs.Dayjs, dayjs.Dayjs] | null, [string, string]): void} [props.onChange] - Callback when date range changes.
 *
 * @returns {JSX.Element}
 */
type PresetType = {
  label: string;
  value: [dayjs.Dayjs, dayjs.Dayjs] | [dayjs.Dayjs | null, dayjs.Dayjs | null];
};

type DateRangePickerProps = {
  allowClear?: boolean;
  presets?: PresetType[];
  onChange?: (val: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null, str: [string, string]) => void;
};
function DateRangePickerComponent({
  allowClear = true,
  presets = [],
  onChange = () => {},
}: DateRangePickerProps) {
  const { t } = useTranslation();
  const safePresets = presets?.length ? presets : [];

  const defaultPresets: PresetType[] = safePresets?.length
    ? safePresets
    : [
        {
          label: t("today"),
          value: [dayjs(), dayjs()],
        },
        {
          label: t("lastDays", { count: 7 }),
          value: [dayjs().add(-7, "d"), dayjs()],
        },
        {
          label: t("lastDays", { count: 14 }),
          value: [dayjs().add(-14, "d"), dayjs()],
        },
        {
          label: t("lastDays", { count: 30 }),
          value: [dayjs().add(-30, "d"), dayjs()],
        },
        {
          label: t("lastDays", { count: 90 }),
          value: [dayjs().add(-90, "d"), dayjs()],
        },
      ];

  return (
    <DatePicker.RangePicker
      allowClear={allowClear}
      presets={defaultPresets}
      onChange={(val, str) => {
        onChange(val, str);
      }}
    />
  );
}

export default DateRangePickerComponent;
