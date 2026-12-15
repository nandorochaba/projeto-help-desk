import { useId } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Ticket,
} from "lucide-react";

type KpiAccent = "blue" | "green" | "orange" | "purple";
type KpiIconType = "ticket" | "check" | "clock" | "alert";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: KpiIconType;
  accent: KpiAccent;
  sparkline: number[];
  trend: number | null;
  invertTrend?: boolean;
  helperText: string;
}

const ACCENT_CONFIG: Record<
  KpiAccent,
  {
    badgeBg: string;
    badgeShape: string;
    stroke: string;
    fillStart: string;
    fillEnd: string;
  }
> = {
  blue: {
    badgeBg: "bg-[#2563EB] shadow-[0_6px_14px_-5px_rgba(37,99,235,0.55)]",
    badgeShape: "rounded-xl",
    stroke: "#2563EB",
    fillStart: "rgba(37, 99, 235, 0.24)",
    fillEnd: "rgba(37, 99, 235, 0.01)",
  },
  green: {
    badgeBg: "bg-[#16A34A] shadow-[0_6px_14px_-5px_rgba(22,163,74,0.55)]",
    badgeShape: "rounded-full",
    stroke: "#16A34A",
    fillStart: "rgba(22, 163, 74, 0.22)",
    fillEnd: "rgba(22, 163, 74, 0.01)",
  },
  orange: {
    badgeBg: "bg-[#F59E0B] shadow-[0_6px_14px_-5px_rgba(245,158,11,0.55)]",
    badgeShape: "rounded-full",
    stroke: "#F59E0B",
    fillStart: "rgba(245, 158, 11, 0.24)",
    fillEnd: "rgba(245, 158, 11, 0.01)",
  },
  purple: {
    badgeBg: "bg-[#9333EA] shadow-[0_6px_14px_-5px_rgba(147,51,234,0.55)]",
    badgeShape: "rounded-xl",
    stroke: "#9333EA",
    fillStart: "rgba(147, 51, 234, 0.22)",
    fillEnd: "rgba(147, 51, 234, 0.01)",
  },
};

function buildSparklinePaths(values: number[]): { line: string; area: string } {
  const width = 80;
  const height = 34;
  const padTop = 4;
  const padBottom = 3;
  const pointsCount = Math.max(2, values.length);
  const safeValues = values.length >= 2 ? values : [0, values[0] ?? 0];
  const maxVal = Math.max(...safeValues, 0);

  const coords = safeValues.map((val, idx) => {
    const x = (idx / (pointsCount - 1)) * width;
    const normalized = maxVal > 0 ? val / maxVal : 0;
    const y =
      maxVal > 0
        ? padTop + (1 - normalized) * (height - padTop - padBottom)
        : height - padBottom - 2;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  let line = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = Number(((prev.x + curr.x) / 2).toFixed(1));
    line += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const last = coords[coords.length - 1];
  const first = coords[0];
  const area = `${line} L ${last.x} ${height} L ${first.x} ${height} Z`;

  return { line, area };
}

function renderIcon(type: KpiIconType) {
  switch (type) {
    case "ticket":
      return <Ticket className="h-5 w-5 text-white" strokeWidth={2.2} />;
    case "check":
      return <Check className="h-5 w-5 text-white" strokeWidth={2.6} />;
    case "clock":
      return <Clock className="h-5 w-5 text-white" strokeWidth={2.2} />;
    case "alert":
      return <AlertTriangle className="h-5 w-5 text-white" strokeWidth={2.2} />;
  }
}

export function KpiCard({
  title,
  value,
  icon,
  accent,
  sparkline,
  trend,
  invertTrend = false,
  helperText,
}: KpiCardProps) {
  const gradId = useId();
  const cfg = ACCENT_CONFIG[accent];
  const { line, area } = buildSparklinePaths(sparkline);

  const trendIsPositive = trend !== null && trend > 0;
  const trendIsGood =
    trend === null
      ? true
      : invertTrend
        ? trend <= 0
        : trend >= 0;

  return (
    <article className="saas-card flex flex-col justify-between p-5 transition-shadow hover:shadow-[0_2px_4px_rgba(16,21,34,0.05),0_10px_22px_-10px_rgba(16,21,34,0.1)]">
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center ${cfg.badgeShape} ${cfg.badgeBg}`}
        >
          {renderIcon(icon)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-medium leading-snug text-[#64748B]">{title}</p>
          <div className="mt-1.5 flex items-end justify-between gap-2">
            <p className="whitespace-nowrap text-[24px] font-bold leading-none tracking-tight text-[#111827] tabular-nums 2xl:text-[28px]">
              {value}
            </p>

            <svg
              viewBox="0 0 80 34"
              className="h-[34px] w-[62px] shrink-0 overflow-visible 2xl:w-[74px]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={cfg.fillStart} />
                  <stop offset="100%" stopColor={cfg.fillEnd} />
                </linearGradient>
              </defs>
              <path d={area} fill={`url(#${gradId})`} />
              <path
                d={line}
                fill="none"
                stroke={cfg.stroke}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 border-t border-[#F1F5F9] pt-2.5 text-[11.5px]">
        {trend !== null ? (
          <>
            <span
              className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
                trendIsGood ? "text-[#16A34A]" : "text-[#EF4444]"
              }`}
            >
              {trendIsPositive ? (
                <ArrowUp className="h-3 w-3" />
              ) : (
                <ArrowDown className="h-3 w-3" />
              )}
              {trend > 0 ? `+${trend}%` : `${trend}%`}
            </span>
            <span className="truncate text-[#64748B]">em relação ao período anterior</span>
          </>
        ) : (
          <span className="truncate text-[#64748B]">{helperText}</span>
        )}
      </div>
    </article>
  );
}
