import { Mic, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const QA = [
  {
    q: "Why did my status change?",
    a: "Two of your signals moved outside your own usual range this week: sleep is down about 16% and activity is down about 17%. Hydration and resting heart rate are still inside your range. I can't tell you the cause from these measurements alone.",
  },
  {
    q: "How is my sleep compared with my normal?",
    a: "Your usual is 7.4 hours. Over the last 7 days you averaged 6.2 hours, which is below your typical range. It is a change from your own pattern, not a diagnosis.",
  },
  {
    q: "What should I keep an eye on?",
    a: "Log sleep for the next 3 nights and watch whether it returns toward your range. If the pattern lasts more than a few days or worries you, consider speaking with a healthcare professional.",
  },
  {
    q: "What was my blood pressure yesterday?",
    a: "I don't have any blood pressure readings for you. Aurollis tracks sleep, activity, hydration and resting heart rate, and I only answer from what you have logged.",
  },
];

/** Sample conversation: tap a question and the answer types itself out. */
export function AssistantDemo() {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const item = QA[index] ?? QA[0]!;
  const done = shown >= item.a.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(item.a.length);
      return;
    }
    setShown(0);
    const timer = window.setInterval(() => {
      setShown((n) => {
        if (n >= item.a.length) {
          window.clearInterval(timer);
          return n;
        }
        return n + 3;
      });
    }, 22);
    return () => window.clearInterval(timer);
  }, [item]);

  return (
    <div className="glass-panel grid gap-6 p-5 sm:p-8 md:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="eyebrow">Tap a question</p>
        <div className="mt-4 flex flex-col gap-2">
          {QA.map((entry, i) => (
            <button
              key={entry.q}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "rounded-2xl px-4 py-3 text-left text-sm font-medium transition-all",
                i === index ? "bg-primary text-primary-foreground" : "glass-tile text-muted-foreground hover:translate-x-1 hover:text-foreground",
              )}
            >
              {entry.q}
            </button>
          ))}
        </div>
        <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <Mic className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          In the app you can also ask out loud. Spoken answers are kept to one to three short sentences.
        </p>
      </div>

      <div className="glass-tile flex min-h-72 flex-col gap-4 p-5" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={item.q}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
              {item.q}
            </p>
            <div className="flex max-w-[92%] gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <p className="rounded-2xl rounded-tl-md bg-accent px-4 py-2.5 text-sm leading-relaxed">
                {item.a.slice(0, shown)}
                {done ? null : <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-foreground" />}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
        <p className="mt-auto text-xs text-muted-foreground">Sample conversation using the example week above.</p>
      </div>
    </div>
  );
}
