import { useState } from "react";
import { motion } from "motion/react";
import { Box, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type CameraPreset = "iso" | "hero" | "top";

const CAMERA_ANGLES: Record<CameraPreset, { rotateX: number; rotateZ: number; label: string }> = {
  iso: { rotateX: 54, rotateZ: -38, label: "Isometric" },
  hero: { rotateX: 38, rotateZ: -16, label: "Low angle" },
  top: { rotateX: 12, rotateZ: 0, label: "Top view" },
};

// 28 days (4 weeks x 7 days) of sample intensity levels (0..4)
const INITIAL_LEVELS: number[] = [
  1, 3, 2, 4, 3, 2, 1,
  2, 4, 3, 4, 4, 3, 2,
  3, 3, 4, 2, 4, 4, 3,
  2, 4, 4, 3, 4, 3, 4,
];

const LEVEL_STYLES: Record<number, { top: string; left: string; right: string; height: number; label: string }> = {
  0: { top: "#EAE8E3", left: "#DEDBD4", right: "#D2CFC7", height: 10, label: "Rest" },
  1: { top: "#FED7AA", left: "#FDBA74", right: "#FB923C", height: 22, label: "1/4 done" },
  2: { top: "#FB923C", left: "#F97316", right: "#EA580C", height: 36, label: "2/4 done" },
  3: { top: "#22C55E", left: "#16A34A", right: "#15803D", height: 50, label: "3/4 done" },
  4: { top: "#1A1A1A", left: "#2B2B28", right: "#0E0E0C", height: 64, label: "4/4 perfect" },
};

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Pure CSS 3D isometric habit matrix built with motion/react.
 * Zero WebGL/Three.js bundle overhead, 60fps GPU-composited, interactive.
 */
export function Habit3DMatrix({ className }: { className?: string }) {
  const [levels, setLevels] = useState<number[]>(INITIAL_LEVELS);
  const [camera, setCamera] = useState<CameraPreset>("iso");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeAngle = CAMERA_ANGLES[camera];
  const perfectDays = levels.filter((l) => l === 4).length;
  const activeDays = levels.filter((l) => l > 0).length;
  const hoveredLevel = hoveredIdx !== null ? levels[hoveredIdx] ?? 0 : null;

  const cycleBlock = (idx: number) => {
    setLevels((prev) => prev.map((v, i) => (i === idx ? (v + 1) % 5 : v)));
  };

  const resetMatrix = () => setLevels(INITIAL_LEVELS);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[32px] border border-border bg-surface p-6 shadow-[var(--shadow-nav)] sm:p-8",
        className,
      )}
    >
      {/* Subtle warm radial glow behind 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: "var(--orange)" }}
      />

      {/* Header bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-orange">
            <Box className="size-3.5" aria-hidden="true" />
            Interactive 3D Streak Matrix
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
            28 days in tactile depth.
          </h3>
          <p className="mt-1 text-sm text-ink-secondary">
            Click any 3D block to cycle daily completion height. Switch camera angles below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-border bg-surface-soft p-1">
            {(Object.keys(CAMERA_ANGLES) as CameraPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCamera(preset)}
                className={cn(
                  "relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  camera === preset ? "text-surface" : "text-ink-secondary hover:text-ink",
                )}
              >
                {camera === preset && (
                  <motion.span
                    layoutId="matrix-cam-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10">{CAMERA_ANGLES[preset].label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetMatrix}
            aria-label="Reset 3D matrix"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface-soft text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 3D Isometric Stage */}
      <div className="relative mt-6 flex min-h-[290px] items-center justify-center overflow-hidden rounded-[24px] bg-surface-soft px-4 py-10 sm:min-h-[340px]">
        {/* Live hovered chip */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink shadow-[var(--shadow-card)]">
          <Sparkles className="size-3.5 text-orange" aria-hidden="true" />
          {hoveredIdx !== null && hoveredLevel !== null ? (
            <span>
              Week {Math.floor(hoveredIdx / 7) + 1} · {DAY_NAMES[hoveredIdx % 7]}:{" "}
              <strong>{LEVEL_STYLES[hoveredLevel]?.label}</strong>
            </span>
          ) : (
            <span>
              <strong>{activeDays}</strong> active · <strong>{perfectDays}</strong> perfect days
            </span>
          )}
        </div>

        <div
          className="relative flex items-center justify-center"
          style={{ perspective: "1000px" }}
        >
          <motion.div
            animate={{
              rotateX: activeAngle.rotateX,
              rotateZ: activeAngle.rotateZ,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            style={{ transformStyle: "preserve-3d" }}
            className="grid grid-cols-7 gap-2.5 sm:gap-3"
          >
            {levels.map((level, idx) => {
              const st = LEVEL_STYLES[level] ?? LEVEL_STYLES[0]!;
              const isHovered = hoveredIdx === idx;
              const size = 28;
              const h = isHovered ? st.height + 10 : st.height;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => cycleBlock(idx)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`Week ${Math.floor(idx / 7) + 1} ${DAY_NAMES[idx % 7]}: ${st.label}. Click to cycle.`}
                  style={{
                    width: size,
                    height: size,
                    transformStyle: "preserve-3d",
                  }}
                  className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-orange"
                >
                  {/* Base floor shadow */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[4px] bg-black/10"
                    style={{ transform: "translateZ(-1px)" }}
                  />

                  {/* Top face */}
                  <motion.span
                    aria-hidden="true"
                    animate={{
                      transform: `translateZ(${h}px)`,
                      backgroundColor: st.top,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    className="absolute inset-0 rounded-[4px] border border-white/25"
                  />

                  {/* Front/Bottom face */}
                  <motion.span
                    aria-hidden="true"
                    animate={{
                      height: h,
                      backgroundColor: st.left,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: 0,
                      width: size,
                      transformOrigin: "bottom",
                      transform: "rotateX(-90deg)",
                      borderBottomLeftRadius: 3,
                      borderBottomRightRadius: 3,
                    }}
                  />

                  {/* Right face */}
                  <motion.span
                    aria-hidden="true"
                    animate={{
                      width: h,
                      backgroundColor: st.right,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      height: size,
                      transformOrigin: "right",
                      transform: "rotateY(90deg)",
                      borderTopRightRadius: 3,
                      borderBottomRightRadius: 3,
                    }}
                  />
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-faint">
        <span>Zero WebGL overhead · Pure GPU-composited CSS 3D</span>
        <div className="flex items-center gap-2">
          <span>Rest</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className="size-3.5 rounded-[4px]"
              style={{ backgroundColor: LEVEL_STYLES[lvl]!.top }}
              title={LEVEL_STYLES[lvl]!.label}
            />
          ))}
          <span>Perfect</span>
        </div>
      </div>
    </div>
  );
}
