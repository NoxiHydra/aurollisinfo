import { useMotionValueEvent, useSpring } from "motion/react";
import { useEffect, useRef } from "react";

/** A number that glides to its new value instead of jumping. */
export function AnimatedNumber({
  value,
  decimals = 0,
  className,
}: {
  value: number;
  decimals?: number;
  className?: string;
}) {
  const format = (n: number) =>
    n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const ref = useRef<HTMLSpanElement>(null);
  const spring = useSpring(value, { stiffness: 140, damping: 22 });

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useMotionValueEvent(spring, "change", (latest) => {
    if (ref.current) ref.current.textContent = format(latest);
  });

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
