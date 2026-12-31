import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect } from "react";

/** Fixed, drifting colour fields behind every page, plus a soft glow that trails the cursor. */
export function AuraBackdrop() {
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const sx = useSpring(x, { stiffness: 60, damping: 20 });
  const sy = useSpring(y, { stiffness: 60, damping: 20 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX - 260);
      y.set(event.clientY - 260);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      <div className="absolute inset-0 opacity-(--aura-opacity)">
      <div className="aura-blob -left-[12vw] -top-[18vh] h-[58vh] w-[52vw] animate-[drift-a_22s_ease-in-out_infinite] bg-aura-a opacity-30 transition-colors duration-1000" />
      <div className="aura-blob -right-[14vw] top-[12vh] h-[52vh] w-[46vw] animate-[drift-b_26s_ease-in-out_infinite] bg-aura-b opacity-25 transition-colors duration-1000" />
      <div className="aura-blob -bottom-[22vh] left-[22vw] h-[50vh] w-[50vw] animate-[drift-a_30s_ease-in-out_infinite_reverse] bg-aura-c opacity-20 transition-colors duration-1000" />
      <motion.div
        style={{ x: sx, y: sy }}
        className="absolute left-0 top-0 h-[520px] w-[520px] rounded-full bg-aura-a opacity-[0.13] blur-[110px] transition-colors duration-1000"
      />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--color-background)_100%)] opacity-70" />
    </div>
  );
}
