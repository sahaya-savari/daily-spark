import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  inView?: boolean;
}

/**
 * React Bits inspired BlurText: words animate smoothly from blurred + offset
 * into sharp focus with staggered spring easing.
 */
export function BlurText({
  text,
  className,
  delay = 0,
  stagger = 0.065,
  as = "span",
  inView = false,
}: BlurTextProps) {
  const words = text.split(" ");
  const Tag = as;

  return (
    <Tag className={cn("inline-flex flex-wrap gap-x-[0.26em]", className)}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="inline-block will-change-[transform,filter,opacity]"
          initial={{ filter: "blur(10px)", opacity: 0, y: 18 }}
          animate={!inView ? { filter: "blur(0px)", opacity: 1, y: 0 } : undefined}
          whileInView={inView ? { filter: "blur(0px)", opacity: 1, y: 0 } : undefined}
          viewport={inView ? { once: true, amount: 0.2 } : undefined}
          transition={{
            duration: 0.55,
            delay: delay + idx * stagger,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
