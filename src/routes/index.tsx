import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Brain,
  CalendarClock,
  Droplets,
  Footprints,
  HeartPulse,
  LayoutDashboard,
  Moon,
  ShieldPlus,
} from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import { AuraSwitcher } from "@/components/site/AuraSwitcher";
import { BaselineSimulator } from "@/components/site/BaselineSimulator";
import { CtaBand } from "@/components/site/CtaBand";
import { LogoMark } from "@/components/site/Logo";
import { Pipeline } from "@/components/site/Pipeline";
import { Reveal, SectionHeading } from "@/components/site/Reveal";
import { SpotlightCard } from "@/components/site/SpotlightCard";
import { WatchDevice } from "@/components/site/WatchJourney";
import { Waveform } from "@/components/site/Waveform";
import { APP_URL } from "@/lib/site-content";
import { cn } from "@/lib/utils";

const TITLE = "Aurollis — your personal health baseline & early-warning system";
const DESCRIPTION =
  "Aurollis learns what is normal for you, notices when sleep, activity, hydration or resting heart rate change, explains why and suggests safe next steps.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const HEADLINE = ["Understand", "your", "health."];

const HERO_METRICS = [
  { icon: Moon, label: "Sleep", value: "5.1 h", delta: "−31%", bad: true },
  { icon: Footprints, label: "Activity", value: "4,200", delta: "−46%", bad: true },
  { icon: Droplets, label: "Hydration", value: "1,600 ml", delta: "−24%", bad: true },
  { icon: HeartPulse, label: "Resting HR", value: "79 BPM", delta: "+9.7%", bad: true },
];

const SCREENS = [
  { icon: LayoutDashboard, title: "Dashboard", body: "One status answers the question that matters: how am I doing compared with my normal?", span: "md:col-span-2" },
  { icon: HeartPulse, title: "Vitals", body: "Log sleep, steps, water and resting heart rate, plus a BMI calculator with history.", span: "" },
  { icon: Brain, title: "Insights", body: "Your baseline, recent deviations, how long a pattern has lasted and its strength.", span: "" },
  { icon: CalendarClock, title: "Timeline", body: "Day by day, watch a pattern form and return toward your baseline.", span: "" },
  { icon: Activity, title: "AI Assistant", body: "Ask about your own numbers by typing or by voice. It never invents data.", span: "" },
  { icon: ShieldPlus, title: "Smart Aid", body: "Emergency Mode, voice SOS and incident reports with calm first-response guidance.", span: "md:col-span-2" },
];

function HeroVisual() {
  return (
    <SpotlightCard tilt={9} className="mx-auto w-full max-w-md p-6 sm:p-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LogoMark spin className="h-10 w-10" />
          <div>
            <p className="eyebrow">Today</p>
            <p className="text-sm font-medium">Compared with your normal</p>
          </div>
        </div>
        <span className="relative grid size-9 place-items-center">
          <span className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full bg-status-important" />
          <span className="relative size-3.5 rounded-full bg-status-important" />
        </span>
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-status-important">Important</p>
      <p className="mt-1.5 font-display text-xl font-medium leading-snug">
        Your recent measurements show a persistent change from your usual baseline.
      </p>
      <Waveform className="mt-4 text-foreground" />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {HERO_METRICS.map((metric, i) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.12, duration: 0.5 }}
              className="glass-tile p-3.5"
            >
              <div className="flex items-center justify-between text-muted-foreground">
                <Icon className="size-4" aria-hidden />
                <span className="text-xs font-semibold text-status-important">{metric.delta}</span>
              </div>
              <p className="mt-2 font-display text-lg font-medium tabular-nums">{metric.value}</p>
              <p className="text-xs text-muted-foreground">{metric.label}</p>
            </motion.div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-status-important-soft px-4 py-3 text-sm font-semibold">
        Why? <ArrowRight className="size-4" aria-hidden />
      </div>
      <p className="mt-3 text-center text-[11px] text-muted-foreground">Example screen with sample numbers</p>
    </SpotlightCard>
  );
}

function Index() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <>
      <section ref={heroRef} className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-36 sm:px-8 sm:pt-44 lg:min-h-[min(100vh,60rem)] lg:grid-cols-[1.1fr_0.9fr] lg:pb-24">
        <motion.div style={{ y: textY, opacity: fade }}>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="glass-chip inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-muted-foreground"
          >
            <span className="size-1.5 rounded-full bg-status-normal" />
            Personal health pattern &amp; early-warning system
          </motion.p>
          <h1 className="mt-6 text-5xl font-medium leading-[1.02] sm:text-6xl lg:text-7xl">
            {HEADLINE.map((word, i) => (
              <span key={word} className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.15 + i * 0.09, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
            <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <motion.span
                className="text-aura inline-block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                Earlier.
              </motion.span>
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.7 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            Aurollis learns what is normal <em className="not-italic text-foreground">for you</em>, notices when your sleep,
            activity, hydration or resting heart rate drift away from it, tells you why, and suggests safe next steps. It
            never diagnoses.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href={APP_URL}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground transition-transform hover:scale-[1.04] active:scale-95"
            >
              Open Aurollis
              <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </a>
            <a
              href="#simulator"
              className="glass-chip group inline-flex items-center gap-2 px-7 py-3.5 text-base font-semibold transition-colors hover:bg-accent"
            >
              Try the pattern engine
              <ArrowDown className="size-5 transition-transform group-hover:translate-y-0.5" aria-hidden />
            </a>
          </motion.div>
          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-12 grid max-w-lg grid-cols-3 gap-6"
          >
            {[
              ["4", "everyday signals"],
              ["28 days", "to learn your normal"],
              ["0", "diagnoses, by design"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-display text-2xl font-medium sm:text-3xl">{value}</dt>
                <dd className="mt-1 text-xs leading-snug text-muted-foreground sm:text-sm">{label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div
          style={{ y: visualY }}
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroVisual />
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
        <SectionHeading
          eyebrow="The idea"
          title={
            <>
              Not &ldquo;is this number good?&rdquo; but <span className="text-aura">&ldquo;is this normal for me?&rdquo;</span>
            </>
          }
          lead="Generic targets miss the point. Six steps turn your own history into an early, honest heads-up."
        />
        <div className="mt-12">
          <Pipeline />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="Try it yourself"
          title="Move the sliders. Watch the status think."
          lead="This is the same logic the app runs. Drag last week's averages away from the usual range and see when Aurollis speaks up, and what it says."
        />
        <Reveal className="mt-12">
          <BaselineSimulator />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading eyebrow="Inside the app" title="Six screens, one calm picture" />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {SCREENS.map((screen, i) => {
            const Icon = screen.icon;
            return (
              <Reveal key={screen.title} delay={i * 0.06} className={cn(screen.span)}>
                <Link to="/features" hash={screen.title.toLowerCase().replace(/\s+/g, "-")} className="block h-full rounded-[1.75rem] outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                  <SpotlightCard className="group h-full p-6 sm:p-7">
                    <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-xl font-medium">{screen.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{screen.body}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                      See more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </SpotlightCard>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <Reveal>
          <Link to="/watch" className="group block rounded-[1.75rem] outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            <div className="glass-panel grid items-center gap-10 overflow-hidden p-7 sm:p-10 md:grid-cols-[1fr_auto]">
              <div>
                <p className="eyebrow">New · Smart Aid Watch</p>
                <h2 className="mt-3 text-3xl font-medium sm:text-4xl">
                  Scroll your way <span className="text-aura">inside the watch.</span>
                </h2>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
                  A wrist SOS that opens Emergency Mode in Aurollis. Step into the watch, see each feature, and try the SOS
                  button yourself.
                </p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform group-hover:scale-[1.04]">
                  Step inside <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </div>
              <div className="mx-auto px-10 py-16 transition-transform duration-700 group-hover:rotate-[-6deg] group-hover:scale-110">
                <WatchDevice className="h-52" />
              </div>
            </div>
          </Link>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <Reveal>
          <div className="glass-panel grid gap-8 p-7 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="eyebrow">Make it yours</p>
              <h2 className="mt-3 text-3xl font-medium sm:text-4xl">Five auras. Pick one and watch this page change.</h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
                The app comes with the same five colour moods, light and dark themes, and a choice of frosted glass or
                calmer solid panels.
              </p>
            </div>
            <AuraSwitcher />
          </div>
        </Reveal>
      </section>

      <CtaBand
        title="See your own pattern, not an average."
        lead="Open Aurollis, switch on Demo Mode to watch a pattern form and recover, then start logging your own days."
      />
    </>
  );
}
