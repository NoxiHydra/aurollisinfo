import { Check, FileClock, MapPin, Phone, RotateCcw, ShieldPlus, UserRound, Watch } from "lucide-react";
import { animate, motion, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

const STEPS = [
  { icon: Watch, title: "SOS received", body: "Source: Smart Aid Watch (simulated)." },
  { icon: ShieldPlus, title: "Emergency Mode is on", body: "Stay where you are if it is safe." },
  { icon: MapPin, title: "Location and health summary saved", body: "Your pattern status and days logged go into the record." },
  { icon: FileClock, title: "Incident record created", body: "You can look back at what happened later." },
];

const HOLD_SECONDS = 1.2;

/** Press and hold the watch button, then watch what the app does with the SOS. */
export function WatchSosDemo() {
  const hold = useMotionValue(0);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const [sent, setSent] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!sent || shown >= STEPS.length) return;
    const id = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 250 : 800);
    return () => window.clearTimeout(id);
  }, [sent, shown]);

  function send() {
    controls.current?.stop();
    hold.set(1);
    setSent(true);
  }

  function startHold(event: PointerEvent<HTMLButtonElement>) {
    if (sent) return;
    // Keep receiving this pointer even if the finger drifts off the button.
    event.currentTarget.setPointerCapture(event.pointerId);
    controls.current?.stop();
    controls.current = animate(hold, 1, { duration: HOLD_SECONDS * (1 - hold.get()), ease: "linear", onComplete: send });
  }

  function endHold() {
    if (sent) return;
    controls.current?.stop();
    controls.current = animate(hold, 0, { duration: 0.3 });
  }

  function reset() {
    controls.current?.stop();
    hold.set(0);
    setSent(false);
    setShown(0);
  }

  // A keyboard "click" has no pointer to hold down, so it sends straight away.
  function onClick(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0) send();
  }

  return (
    <div className="glass-panel grid gap-8 p-6 sm:p-10 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
      <div className="mx-auto flex flex-col items-center">
        <div className="relative grid size-56 place-items-center">
          <svg viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute inset-0 -rotate-90">
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3" />
            <motion.circle cx="50" cy="50" r="46" fill="none" stroke="var(--status-important)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: hold }} />
          </svg>
          <button
            type="button"
            disabled={sent}
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onClick={onClick}
            onContextMenu={(event) => event.preventDefault()}
            className={cn(
              "grid size-44 touch-none select-none place-items-center rounded-full font-display text-3xl font-semibold tracking-widest outline-hidden transition-transform focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
              sent ? "bg-status-important text-background" : "bg-status-important-soft text-status-important",
            )}
          >
            {sent ? <Check className="size-12" aria-label="SOS sent" /> : "SOS"}
          </button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
          {sent ? "SOS sent to Aurollis" : "Press and hold to send"}
        </p>
        {sent ? (
          <button type="button" onClick={reset} className="glass-chip mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent">
            <RotateCcw className="size-4" aria-hidden /> Try again
          </button>
        ) : null}
      </div>

      <div>
        <p className="eyebrow">What Aurollis does next</p>
        <ol className="mt-5 grid gap-3">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const on = i < shown;
            return (
              <motion.li
                key={step.title}
                animate={{ opacity: on ? 1 : 0.35, x: on ? 0 : -8 }}
                transition={{ duration: 0.45 }}
                className="glass-tile grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-4"
              >
                <span className={cn("grid size-10 place-items-center rounded-2xl transition-colors", on ? "bg-status-important-soft text-status-important" : "bg-accent text-muted-foreground")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-base font-medium">{step.title}</span>
                  <span className="block text-sm text-muted-foreground">{step.body}</span>
                </span>
              </motion.li>
            );
          })}
        </ol>
        <motion.div animate={{ opacity: shown >= STEPS.length ? 1 : 0.35 }} className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="glass-chip inline-flex items-center gap-2 px-4 py-2">
            <Phone className="size-4" aria-hidden /> Call emergency services
          </span>
          <span className="glass-chip inline-flex items-center gap-2 px-4 py-2">
            <UserRound className="size-4" aria-hidden /> Message trusted contact
          </span>
        </motion.div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          This is a demonstration on this page only; nothing is sent. In the app, Aurollis does not contact emergency services for you: it
          prepares the information and you confirm every action.
        </p>
      </div>
    </div>
  );
}
