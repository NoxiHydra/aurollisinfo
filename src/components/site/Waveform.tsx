import { cn } from "@/lib/utils";

const PATH =
  "M0 30 H70 l10 -6 l10 6 h28 l8 -22 l10 40 l9 -30 l7 12 h40 l10 -6 l10 6 h30 l8 -22 l10 40 l9 -30 l7 12 h44 l10 -6 l10 6 h28 l8 -22 l10 40 l9 -30 l7 12 h70";

/** Hairline pulse trace that keeps travelling left to right. */
export function Waveform({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden className={cn("h-12 w-full", className)}>
      <path d={PATH} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={1.2} />
      <path
        d={PATH}
        fill="none"
        stroke="url(#wave-grad)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeDasharray="160 440"
        className="animate-[wave-dash_4.5s_linear_infinite]"
      />
      <defs>
        <linearGradient id="wave-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--aura-b)" />
          <stop offset="1" stopColor="var(--aura-c)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
