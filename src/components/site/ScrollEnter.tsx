import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Scroll-linked entrance from the side: the block slides in, turns toward the viewer and
 * settles with a spring as it scrolls up the viewport.
 */
export function ScrollEnter({
  children,
  className,
  from = "right",
  distance = 110,
  rotate = 14,
}: {
  children: ReactNode;
  className?: string;
  from?: "left" | "right";
  distance?: number;
  rotate?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 96%", "start 38%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 85, damping: 24, restDelta: 0.001 });
  const sign = from === "right" ? 1 : -1;

  const x = useTransform(progress, [0, 1], [sign * distance, 0]);
  const rotateY = useTransform(progress, [0, 1], [sign * -rotate, 0]);
  const scale = useTransform(progress, [0, 1], [0.94, 1]);
  const opacity = useTransform(progress, [0, 0.45], [0, 1]);

  if (reduced)
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );

  return (
    <motion.div
      ref={ref}
      style={{ x, rotateY, scale, opacity, transformPerspective: 1200 }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
