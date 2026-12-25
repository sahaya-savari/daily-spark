import { useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  /** Max tilt angle in degrees (default 7). */
  maxTilt?: number;
  /** Perspective depth in px (default 1100). */
  perspective?: number;
  /** Enable subtle specular highlight sheen on pointer move. */
  glare?: boolean;
}

/**
 * Lightweight GPU-accelerated 3D tilt container using motion/react springs.
 * Automatically gentle, accessible, and zero extra dependencies.
 */
export function Tilt3DCard({
  children,
  className,
  maxTilt = 7,
  perspective = 1100,
  glare = true,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const glareX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(circle 260px at ${x} ${y}, rgba(255,255,255,0.65), transparent 70%)`,
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ perspective }}
      className={cn("relative", className)}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}

        {glare && (
          <motion.div
            aria-hidden="true"
            style={{
              opacity: hovered ? 0.28 : 0,
              background: glareBackground,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          />
        )}
      </motion.div>
    </div>
  );
}
