import { SmallAreaChart } from "./components/SmallAreaChart";
import { getBgColor, getIconColor, getTextColor } from "./utils/color.util";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  percentage: number | null;
  trend: "up" | "down" | "flat";
  chartData: { x: string; y: number | null }[];
  metric: string;
  statusMessage?: string;
}

export const MetricsCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  percentage,
  trend,
  chartData,
  metric,
  statusMessage,
}) => {
  return (
    <div className={`card ${getBgColor(metric)}`}>
      <div className="card-body">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <div
              className={`size-12 flex items-center justify-center rounded-md ${getIconColor(
                metric
              )}`}
            >
              {icon}
            </div>
          </div>
          <div className="flex-grow">
            <h5 className={`mb-1 text-16 font-medium ${getTextColor(metric)}`}>
              {title}
            </h5>
            <p className={`${getTextColor(metric)} opacity-80`}>{value}</p>
          </div>
          <div className={`flex-shrink-0 ${trend === "up" ? "text-green-600 dark:text-green-300" : trend === "down" ? "text-red-600 dark:text-red-300" : "text-slate-500 dark:text-zink-300"}`}>
            <span className="text-16">{percentage === null ? "—" : `${percentage.toFixed(1)}%`}</span>
            {percentage !== null && trend !== "flat" && <i className={`ri-arrow-${trend}-line align-middle`} aria-hidden="true" />}
          </div>
        </div>
        {statusMessage && <p className="mb-0 mt-1 text-xs text-amber-700 dark:text-amber-300">{statusMessage}</p>}
        <SmallAreaChart data={chartData} metric={metric} title={title} />
      </div>
    </div>
  );
};
