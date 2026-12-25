import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface MiniTrendChartProps {
  /** Normalized bar values from 0.0 to 1.0. */
  values: number[];
  /** Index of the peak/highlighted bar (defaults to max value). */
  peakIndex?: number;
  /** Optional x-axis labels corresponding to each bar. */
  labels?: string[];
  /** Optional override for percentage labels above nodes. */
  formatValue?: (normalized: number, index: number) => string;
  animated?: boolean;
  ariaLabel?: string;
  className?: string;
  height?: number;
}

/**
 * Siftix / Tuya signature rounded-bar + smooth orange trend line chart with motion.
 */
export function MiniTrendChart({
  values,
  peakIndex,
  labels,
  formatValue = (v) => `${Math.round(v * 100)}%`,
  animated = true,
  ariaLabel = "Completion trend chart",
  className,
  height = 96,
}: MiniTrendChartProps) {
  const safeValues = values.length > 0 ? values : [0.35, 0.55, 0.45, 0.85, 0.65, 0.72, 0.9];
  const maxVal = Math.max(...safeValues, 0);
  const resolvedPeak =
    typeof peakIndex === "number"
      ? peakIndex
      : maxVal > 0
        ? safeValues.reduce((bestIdx, v, idx, arr) => (v > (arr[bestIdx] ?? 0) ? idx : bestIdx), 0)
        : -1;

  const vbW = 280;
  const vbH = 96;
  const padTop = 24;
  const padBottom = labels && labels.length > 0 ? 18 : 4;
  const chartH = vbH - padTop - padBottom;
  const slotW = vbW / safeValues.length;
  const barW = Math.min(26, Math.max(12, slotW * 0.56));

  const points = safeValues.map((raw, i) => {
    const v = Math.max(0.12, Math.min(1, Number.isFinite(raw) ? raw : 0.12));
    const h = v * chartH;
    const cx = slotW * i + slotW / 2;
    const top = vbH - padBottom - h;
    return { cx, top, h, raw: Math.max(0, Math.min(1, raw)), isPeak: i === resolvedPeak };
  });

  const lineD = points.reduce((d, pt, i) => {
    if (i === 0) return `M ${pt.cx} ${pt.top + (pt.isPeak ? 6 : 2)}`;
    const prev = points[i - 1]!;
    const prevY = prev.top + (prev.isPeak ? 6 : 2);
    const curY = pt.top + (pt.isPeak ? 6 : 2);
    const midX = (prev.cx + pt.cx) / 2;
    return `${d} C ${midX} ${prevY}, ${midX} ${curY}, ${pt.cx} ${curY}`;
  }, "");

  const baselineY = vbH - padBottom;

  return (
    <div className={cn("w-full", className)} style={{ height }} role="img" aria-label={ariaLabel}>
      <svg viewBox={`0 0 ${vbW} ${vbH}`} className="h-full w-full overflow-visible" aria-hidden="true">
        {points.map((pt, i) =>
          animated ? (
            <motion.rect
              key={`bar-${i}`}
              x={pt.cx - barW / 2}
              width={barW}
              rx={6}
              ry={6}
              fill={pt.isPeak ? "var(--ink)" : "var(--surface-muted)"}
              initial={{ y: baselineY, height: 0 }}
              animate={{ y: pt.top, height: pt.h }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            />
          ) : (
            <rect
              key={`bar-${i}`}
              x={pt.cx - barW / 2}
              y={pt.top}
              width={barW}
              height={pt.h}
              rx={6}
              ry={6}
              fill={pt.isPeak ? "var(--ink)" : "var(--surface-muted)"}
            />
          ),
        )}

        {animated ? (
          <motion.path
            d={lineD}
            fill="none"
            stroke="var(--orange)"
            strokeWidth={2.2}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          />
        ) : (
          <path
            d={lineD}
            fill="none"
            stroke="var(--orange)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        )}

        {points.map((pt, i) => {
          const cy = pt.top + (pt.isPeak ? 6 : 2);
          return (
            <motion.g
              key={`node-${i}`}
              initial={animated ? { opacity: 0, scale: 0.6 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.25 + i * 0.055 }}
            >
              <circle cx={pt.cx} cy={cy} r={3.6} fill="var(--surface)" stroke="var(--orange)" strokeWidth={2.2} />
              <text
                x={pt.cx}
                y={Math.max(10, cy - 8)}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={pt.isPeak ? 700 : 600}
                fill={pt.isPeak ? "var(--ink)" : "var(--faint)"}
              >
                {formatValue(pt.raw, i)}
              </text>
              {labels?.[i] ? (
                <text
                  x={pt.cx}
                  y={vbH - 3}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={pt.isPeak ? 700 : 500}
                  fill={pt.isPeak ? "var(--ink)" : "var(--faint)"}
                >
                  {labels[i]}
                </text>
              ) : null}
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
