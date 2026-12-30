import { useState } from "react";

import { cn } from "@/lib/utils";

import { AnimatedNumber } from "./AnimatedNumber";

export function bmiStatus(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal weight";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export function computeBmi(heightCm: number, weightKg: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

/** Working copy of the BMI calculator on the Vitals screen. */
export function BmiDemo() {
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(64);
  const bmi = computeBmi(height, weight);
  const marker = Math.min(100, Math.max(0, ((bmi - 14) / (36 - 14)) * 100));

  const fields = [
    { id: "bmi-height", label: "Height", unit: "cm", value: height, set: setHeight, min: 120, max: 210 },
    { id: "bmi-weight", label: "Weight", unit: "kg", value: weight, set: setWeight, min: 30, max: 140 },
  ];

  return (
    <div className="glass-panel p-6 sm:p-7">
      <p className="eyebrow">BMI calculator</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.id} className="glass-tile p-4">
            <div className="flex items-baseline justify-between">
              <label htmlFor={field.id} className="text-sm font-medium">
                {field.label}
              </label>
              <span className="font-display text-lg tabular-nums">
                {field.value} <span className="text-xs text-muted-foreground">{field.unit}</span>
              </span>
            </div>
            <div className="relative mt-3 h-7">
              <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent" />
              <input
                id={field.id}
                type="range"
                min={field.min}
                max={field.max}
                value={field.value}
                onChange={(event) => field.set(Number(event.target.value))}
                className="slider-thumb absolute inset-0 w-full cursor-pointer appearance-none bg-transparent outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-end justify-between gap-4" aria-live="polite">
        <p className="font-display text-5xl font-medium tabular-nums">
          <AnimatedNumber value={bmi} decimals={1} />
        </p>
        <p data-testid="bmi-status" className={cn("glass-chip px-4 py-1.5 text-sm font-semibold")}>
          {bmiStatus(bmi)}
        </p>
      </div>
      <div className="relative mt-5 h-2 rounded-full" style={{ background: "var(--gradient-aura)" }}>
        <span
          aria-hidden
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-4 ring-background transition-[left] duration-300"
          style={{ left: `${marker}%` }}
        />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        BMI is a rough screening number, not a judgement of health. The app saves each result to your history.
      </p>
    </div>
  );
}
