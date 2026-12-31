import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useScroll, useSpring } from "motion/react";
import { useRef } from "react";

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

import { Watch3D } from "./Watch3D";
import { WatchDevice } from "./WatchJourney";

/** Home-page teaser: the 3D watch swings in from the side as the card scrolls into view. */
export function WatchTeaserCard() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "start 22%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, restDelta: 0.001 });

  return (
    <div ref={ref} className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
      <Link
        to="/watch"
        className="group block rounded-[1.75rem] outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="glass-panel grid items-center gap-6 overflow-hidden p-7 sm:p-10 md:grid-cols-[1.05fr_0.95fr] md:gap-4">
          <div className="relative z-10">
            <p className="eyebrow">New · Smart Aid Watch</p>
            <h2 className="mt-3 text-3xl font-medium sm:text-4xl">
              Scroll your way <span className="text-aura">inside the watch.</span>
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
              A wrist SOS that opens Emergency Mode in Aurollis. Step into the watch, see each
              feature, and try the SOS button yourself.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform group-hover:scale-[1.04]">
              Step inside{" "}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </span>
          </div>
          <div className="relative h-80 sm:h-96 md:h-[27rem]">
            <div aria-hidden className="absolute inset-0 grid place-items-center">
              <div
                className="size-[85%] rounded-full opacity-70 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, color-mix(in oklab, var(--aura-a) 40%, transparent), transparent 65%)",
                }}
              />
            </div>
            <Watch3D
              variant={reduced ? "still" : "teaser"}
              progress={progress}
              className="absolute inset-0"
              fallback={<WatchDevice className="mx-auto h-56" />}
            />
          </div>
        </div>
      </Link>
    </div>
  );
}
