import { cn } from "@/lib/utils";

export interface ShinyTextProps {
  text: string;
  className?: string;
  speedSec?: number;
  variant?: "orange" | "light";
}

/**
 * React Bits inspired ShinyText: sleek animated sheen sweep across text.
 */
export function ShinyText({
  text,
  className,
  speedSec = 3.2,
  variant = "orange",
}: ShinyTextProps) {
  const gradient =
    variant === "light"
      ? "linear-gradient(110deg, #FFFFFF 35%, #FED7AA 50%, #FFFFFF 65%)"
      : "linear-gradient(110deg, #EA580C 30%, #FDBA74 48%, #F97316 58%, #EA580C 75%)";

  return (
    <span
      className={cn("inline-block bg-clip-text text-transparent animate-rb-shine", className)}
      style={{
        backgroundImage: gradient,
        backgroundSize: "240% 100%",
        animationDuration: `${speedSec}s`,
      }}
    >
      {text}
    </span>
  );
}
