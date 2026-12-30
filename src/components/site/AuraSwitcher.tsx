import { motion } from "motion/react";

import { cn } from "@/lib/utils";

import { AURAS, useAura } from "./aura";

const SWATCH: Record<string, string> = {
  violet: "linear-gradient(135deg, oklch(0.62 0.2 250), oklch(0.6 0.25 282), oklch(0.58 0.25 326))",
  prism: "linear-gradient(135deg, oklch(0.52 0.25 268), oklch(0.62 0.27 6), oklch(0.8 0.17 68))",
  ember: "linear-gradient(135deg, oklch(0.64 0.23 22), oklch(0.8 0.17 64), oklch(0.56 0.16 335))",
  tidal: "linear-gradient(135deg, oklch(0.58 0.19 248), oklch(0.68 0.14 164), oklch(0.58 0.2 288))",
  blush: "linear-gradient(135deg, oklch(0.82 0.13 50), oklch(0.68 0.22 355), oklch(0.6 0.18 300))",
};

/** Lets visitors repaint the whole site with one of the app's five aura presets. */
export function AuraSwitcher({ compact = false }: { compact?: boolean }) {
  const { aura, setAura } = useAura();

  return (
    <div role="radiogroup" aria-label="Aura colour" className={cn("flex flex-wrap gap-3", compact && "gap-2")}>
      {AURAS.map((option) => {
        const active = option.id === aura;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${option.label} aura`}
            title={option.hint}
            onClick={() => setAura(option.id)}
            className={cn(
              "group relative flex items-center gap-3 rounded-full outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              compact ? "p-1" : "glass-chip py-2 pl-2 pr-5",
            )}
          >
            <span className="relative grid place-items-center">
              {active ? (
                <motion.span
                  layoutId={compact ? "aura-ring-compact" : "aura-ring"}
                  className="absolute -inset-1 rounded-full ring-2 ring-foreground/80"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span
                className={cn("block rounded-full transition-transform group-hover:scale-110", compact ? "size-5" : "size-8")}
                style={{ background: SWATCH[option.id] }}
              />
            </span>
            {compact ? null : (
              <span className={cn("text-sm font-medium", active ? "text-foreground" : "text-muted-foreground")}>
                {option.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
