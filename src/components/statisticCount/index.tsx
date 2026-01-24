import { Card, Statistic } from "antd";
import type { StatisticProps } from "antd";
import CountUp from "react-countup";
import React from "react";

type FormatterValue = number | string;

const formatter = (value: FormatterValue, countUpEnabled: boolean = true) => {
  const num = typeof value === "number" ? value : Number(value);
  if (countUpEnabled) {
    return <CountUp end={num} separator="," decimals={num % 1 !== 0 ? 3 : 0} />;
  }
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/**
 * A reusable statistic component using Ant Design and optional animated CountUp.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {string} props.title - The title displayed above the value.
 * @param {number} props.value - The numerical value to display.
 * @param {boolean} [props.countUpEnabled=true] - Enable or disable CountUp animation.
 * @param {...any} props - Any other props passed to the Ant Design Statistic component.
 * @returns {JSX.Element}
 */
interface StatisticCountProps extends Omit<StatisticProps, "formatter" | "value" | "title"> {
  title: React.ReactNode;
  value: number;
  countUpEnabled?: boolean;
}
const StatisticCount: React.FC<StatisticCountProps> = ({
  title,
  value,
  countUpEnabled = true,
  ...props
}) => {
  return (
    <Card bordered>
      <Statistic
        title={title}
        value={value}
        formatter={(v) => formatter(v, countUpEnabled)}
        {...props}
      />
    </Card>
  );
};

export default StatisticCount;
