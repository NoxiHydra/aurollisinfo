import { ArrowDown, Bluetooth, FileClock, HeartPulse, ShieldPlus, Siren, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

import { Waveform } from "./Waveform";

export type WatchFeature = {
  icon: LucideIcon;
  title: string;
  body: string;
  /** Whether this already works inside the app, or is still on the way. */
  state: "today" | "planned";
};

export const WATCH_FEATURES: WatchFeature[] = [
  {
    icon: Siren,
    title: "SOS from your wrist",
    body: "One press on the watch sends an SOS straight to Aurollis. You can try it today with the simulated watch button inside Smart Aid.",
    state: "today",
  },
  {
    icon: ShieldPlus,
    title: "Emergency Mode opens by itself",
    body: "A watch SOS starts the same calm flow as the in-app button: your location and a health summary are saved, with clear first-response guidance on screen.",
    state: "today",
  },
  {
    icon: FileClock,
    title: "An incident record that says where it came from",
    body: "Every SOS is saved as a record, marked as coming from the Smart Aid Watch, so the story of what happened is never lost.",
    state: "today",
  },
  {
    icon: HeartPulse,
    title: "Live health data from the wrist",
    body: "The goal is for the watch to feed your signals in by itself instead of you logging them. This is not available yet.",
    state: "planned",
  },
  {
    icon: Bluetooth,
    title: "Ready for a real connection",
    body: "The app is already built so a future Bluetooth watch or companion app can plug in without changing the emergency flow. No watch is connected today.",
    state: "planned",
  },
];

export const STATE_LABEL: Record<WatchFeature["state"], string> = {
  today: "Works in the app today (simulated watch)",
  planned: "Planned, not available yet",
};

export function StateChip({ state, className }: { state: WatchFeature["state"]; className?: string }) {
  return (
    <span className={cn("glass-chip inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-muted-foreground", className)}>
      <span className={cn("size-1.5 rounded-full", state === "today" ? "bg-status-normal" : "bg-status-change")} />
      {STATE_LABEL[state]}
    </span>
  );
}

/** The drawn watch: strap, case, crown and a sample face. */
export function WatchDevice({
  className,
  strapStyle,
  faceStyle,
}: {
  className?: string;
  strapStyle?: MotionStyle;
  faceStyle?: MotionStyle;
}) {
  return (
    <div className={cn("relative aspect-[5/6]", className)} aria-hidden>
      <motion.div style={strapStyle ?? {}} className="absolute inset-x-[16%] -top-[30%] bottom-1/2 rounded-t-[2rem] bg-linear-to-b from-transparent to-muted-foreground/30" />
      <motion.div style={strapStyle ?? {}} className="absolute inset-x-[16%] -bottom-[30%] top-1/2 rounded-b-[2rem] bg-linear-to-t from-transparent to-muted-foreground/30" />
      <motion.div style={strapStyle ?? {}} className="absolute -right-[4%] top-[34%] h-[16%] w-[6%] rounded-full bg-muted-foreground/50" />
      <div
        className="relative h-full w-full rounded-[26%/22%] p-[4.5%]"
        style={{ background: "var(--gradient-aura)", boxShadow: "0 40px 90px -40px color-mix(in oklab, var(--aura-a) 80%, transparent)" }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[24%/20%] bg-background">
          <motion.div style={faceStyle ?? {}} className="flex h-full flex-col items-center justify-between px-[10%] py-[12%] text-center">
            <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-status-normal">
              <span className="size-1.5 rounded-full bg-status-normal" /> Normal
            </p>
            <div>
              <p className="font-display text-[2.6rem] font-medium leading-none tabular-nums">10:09</p>
              <Waveform className="mt-1 h-6 text-foreground" />
            </div>
            <p className="rounded-full bg-status-important-soft px-3 py-1 text-[0.65rem] font-bold tracking-widest text-status-important">SOS</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const INSIDE_START = 0.3;
const INSIDE_END = 0.98;

function InsideFeature({ feature, index, total, progress }: { feature: WatchFeature; index: number; total: number; progress: MotionValue<number> }) {
  const span = (INSIDE_END - INSIDE_START) / total;
  const a = INSIDE_START + index * span;
  const last = index === total - 1;
  const stops = last ? [a, a + 0.03, 1] : [a, a + 0.03, a + span - 0.03, a + span];
  const opacity = useTransform(progress, stops, last ? [0, 1, 1] : [0, 1, 1, 0]);
  const y = useTransform(progress, stops, last ? [60, 0, 0] : [60, 0, 0, -60]);
  const scale = useTransform(progress, stops, last ? [0.9, 1, 1] : [0.9, 1, 1, 1.06]);
  const Icon = feature.icon;

  return (
    <motion.article style={{ opacity, y, scale }} className="absolute inset-0 grid place-items-center px-6">
      <div className="max-w-2xl text-center">
        <p className="font-display text-sm font-semibold tabular-nums tracking-[0.3em] text-muted-foreground">
          0{index + 1} / 0{total}
        </p>
        <span className="mx-auto mt-6 grid size-20 place-items-center rounded-[1.75rem] bg-brand-soft text-brand">
          <Icon className="size-9" aria-hidden />
        </span>
        <h2 className="mt-7 text-3xl font-medium leading-[1.08] sm:text-5xl">{feature.title}</h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{feature.body}</p>
        <StateChip state={feature.state} className="mt-7" />
      </div>
    </motion.article>
  );
}

function ProgressDot({ index, total, progress }: { index: number; total: number; progress: MotionValue<number> }) {
  const span = (INSIDE_END - INSIDE_START) / total;
  const a = INSIDE_START + index * span;
  const width = useTransform(progress, [a - 0.01, a + 0.03, a + span - 0.03, a + span + 0.01], [8, 34, 34, index === total - 1 ? 34 : 8]);
  const opacity = useTransform(progress, [a - 0.01, a + 0.03, a + span - 0.03, a + span + 0.01], [0.3, 1, 1, index === total - 1 ? 1 : 0.3]);
  return <motion.span style={{ width, opacity }} className="h-2 rounded-full bg-foreground" />;
}

/** Scroll story: the watch grows until you are inside its screen, then its features pass one by one. */
export function WatchJourney() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, restDelta: 0.0005 });

  const introOpacity = useTransform(progress, [0, 0.09], [1, 0]);
  const introY = useTransform(progress, [0, 0.09], [0, -50]);
  const watchScale = useTransform(progress, [0.03, 0.3], [1, 15], { ease: (t) => t * t * t });
  const watchRotate = useTransform(progress, [0, 0.2], [-7, 0]);
  const watchY = useTransform(progress, [0, 0.15], ["5svh", "0svh"]);
  const strapOpacity = useTransform(progress, [0.1, 0.24], [1, 0]);
  const faceOpacity = useTransform(progress, [0.14, 0.28], [1, 0]);
  const insideOpacity = useTransform(progress, [0.22, 0.3], [0, 1]);
  const ringRotate = useTransform(progress, [0.26, 1], [0, 220]);
  const ringScale = useTransform(progress, [0.26, 0.4, 1], [0.5, 1, 1.25]);

  const header = (
    <>
      <p className="eyebrow">Smart Aid Watch · concept preview</p>
      <h1 className="mt-3 text-4xl font-medium leading-[1.05] sm:text-5xl">
        Help, one press <span className="text-aura">away.</span>
      </h1>
    </>
  );

  if (reduced) {
    return (
      <section className="mx-auto max-w-3xl px-5 pt-36 text-center sm:px-8 sm:pt-44">
        {header}
        <WatchDevice className="mx-auto mt-28 h-64" />
        <ol className="mt-32 grid gap-4 text-left">
          {WATCH_FEATURES.map((feature) => (
            <li key={feature.title} className="glass-panel p-6">
              <h2 className="text-xl font-medium">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              <StateChip state={feature.state} className="mt-4" />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[620vh]" aria-label="Step inside the Smart Aid Watch">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={{ opacity: introOpacity, y: introY }} className="absolute inset-x-0 top-[12svh] z-10 px-5 text-center">
          {header}
        </motion.div>

        <div className="absolute inset-0 grid place-items-center">
          <motion.div style={{ scale: watchScale, rotate: watchRotate, y: watchY }} className="will-change-transform">
            <WatchDevice className="h-[min(16.5rem,29svh)]" strapStyle={{ opacity: strapOpacity }} faceStyle={{ opacity: faceOpacity }} />
          </motion.div>
        </div>

        <motion.div style={{ opacity: introOpacity }} className="absolute inset-x-0 bottom-[6svh] z-10 px-5 text-center">
          <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            A wrist companion for Aurollis Smart Aid. Keep scrolling to step inside it.
          </p>
          <span className="glass-chip mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold">
            Scroll <ArrowDown className="size-4 animate-bounce" aria-hidden />
          </span>
        </motion.div>

        <motion.div style={{ opacity: insideOpacity }} className="absolute inset-0 bg-background">
          <motion.div aria-hidden style={{ rotate: ringRotate, scale: ringScale }} className="absolute inset-0 grid place-items-center">
            <svg viewBox="0 0 800 800" className="h-[150vmin] w-[150vmin] max-w-none">
              <defs>
                <linearGradient id="watch-ring" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--aura-b)" />
                  <stop offset="0.5" stopColor="var(--aura-a)" />
                  <stop offset="1" stopColor="var(--aura-c)" />
                </linearGradient>
              </defs>
              <circle cx="400" cy="400" r="390" fill="none" stroke="url(#watch-ring)" strokeWidth="1.2" strokeDasharray="2 14" opacity="0.7" />
              <circle cx="400" cy="400" r="320" fill="none" stroke="url(#watch-ring)" strokeWidth="2.4" strokeDasharray="520 1500" strokeLinecap="round" />
              <circle cx="400" cy="400" r="250" fill="none" stroke="url(#watch-ring)" strokeWidth="1" strokeDasharray="1 22" opacity="0.6" />
            </svg>
          </motion.div>
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--aura-a) 26%, transparent), transparent 62%)" }}
          />
          {WATCH_FEATURES.map((feature, i) => (
            <InsideFeature key={feature.title} feature={feature} index={i} total={WATCH_FEATURES.length} progress={progress} />
          ))}
          <div aria-hidden className="absolute inset-x-0 bottom-[5svh] flex items-center justify-center gap-2">
            {WATCH_FEATURES.map((feature, i) => (
              <ProgressDot key={feature.title} index={i} total={WATCH_FEATURES.length} progress={progress} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
