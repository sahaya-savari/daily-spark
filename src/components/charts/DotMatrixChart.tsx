import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DotMatrixChartProps {
  /** Normalized bar values from 0.0 to 1.0 (typically 7-12 columns). */
  bars: number[];
  /** Short pill label shown at the top-right (e.g. "+14%", "86%"). */
  badgeLabel?: string;
  /** Highlights active dots in orange instead of charcoal ink. */
  highlight?: boolean;
  /** Animate dots on mount / value change. */
  animated?: boolean;
  /** Accessible description for screen readers. */
  ariaLabel?: string;
  className?: string;
  height?: number;
}

/**
 * Siftix / Tuya signature 7-row rounded-square dot matrix chart with motion.
 */
export function DotMatrixChart({
  bars,
  badgeLabel,
  highlight = false,
  animated = true,
  ariaLabel = "Activity dot matrix chart",
  className,
  height = 88,
}: DotMatrixChartProps) {
  const columns = bars.length > 0 ? bars : [0.2, 0.4, 0.35, 0.6, 0.55, 0.85, 0.75];
  const rows = 7;
  const dotSize = 8;
  const gap = 4;
  const colCount = columns.length;
  const width = colCount * dotSize + (colCount - 1) * gap;
  const svgHeight = rows * dotSize + (rows - 1) * gap;

  return (
    <div
      className={cn("relative flex w-full items-end", className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel}
    >
      <svg
        viewBox={`0 0 ${width} ${svgHeight}`}
        className="h-full w-full overflow-visible"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        {columns.map((rawVal, col) => {
          const val = Math.max(0, Math.min(1, Number.isFinite(rawVal) ? rawVal : 0));
          const activeRows = Math.max(1, Math.min(rows, Math.round(val * rows)));
          return Array.from({ length: rows }, (_, row) => {
            const x = col * (dotSize + gap);
            const y = svgHeight - (row + 1) * dotSize - row * gap;
            const isActive = row < activeRows && val > 0;
            const fillColor = isActive
              ? highlight
                ? "var(--orange)"
                : "var(--ink)"
              : "var(--surface-muted)";

            if (!animated) {
              return (
                <rect
                  key={`${col}-${row}`}
                  x={x}
                  y={y}
                  width={dotSize}
                  height={dotSize}
                  rx={2.2}
                  ry={2.2}
                  fill={fillColor}
                />
              );
            }

            return (
              <motion.rect
                key={`${col}-${row}`}
                x={x}
                y={y}
                width={dotSize}
                height={dotSize}
                rx={2.2}
                ry={2.2}
                initial={{ opacity: 0.25, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1, fill: fillColor }}
                transition={{
                  duration: 0.32,
                  delay: col * 0.045 + row * 0.025,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: `${x + dotSize / 2}px ${y + dotSize / 2}px` }}
              />
            );
          });
        })}
      </svg>

      {badgeLabel ? (
        <motion.span
          key={badgeLabel}
          initial={animated ? { opacity: 0, y: -4, scale: 0.92 } : false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute right-0 top-0 inline-flex items-center gap-0.5 rounded-full border border-[color-mix(in_srgb,var(--green-bright)_28%,transparent)] bg-green-soft px-2.5 py-0.5 text-[11px] font-bold tracking-tight text-green shadow-xs"
        >
          <ArrowUpRight className="size-3" strokeWidth={2.5} aria-hidden="true" />
          {badgeLabel}
        </motion.span>
      ) : null}
    </div>
  );
}
