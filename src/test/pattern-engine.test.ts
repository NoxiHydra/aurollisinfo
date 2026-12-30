import { describe, expect, it } from "vitest";

import { BASELINE_VALUES, SCENARIOS, detectPattern, deviationPct } from "@/lib/pattern-engine";

describe("pattern engine", () => {
  it("reports change against the personal baseline as a percentage", () => {
    expect(Math.round(deviationPct(7.4, 5.1))).toBe(-31);
    expect(Math.round(deviationPct(7800, 4200))).toBe(-46);
    expect(deviationPct(72, 79)).toBeCloseTo(9.7, 1);
  });

  it("stays normal when every signal sits at the personal baseline", () => {
    const result = detectPattern(BASELINE_VALUES, 0);
    expect(result.status).toBe("normal");
    expect(result.drivers).toHaveLength(0);
    expect(result.strength).toBe(0);
  });

  it("flags a change when signals leave the personal range, and important once it persists", () => {
    expect(detectPattern(SCENARIOS.change.recent, SCENARIOS.change.durationDays).status).toBe("change");
    expect(detectPattern(SCENARIOS.important.recent, 2).status).toBe("change");
    expect(detectPattern(SCENARIOS.important.recent, 4).status).toBe("important");
  });

  it("treats a rising resting heart rate, not a falling one, as a possible concern", () => {
    const up = detectPattern({ ...BASELINE_VALUES, restingHr: 79 }, 0);
    const down = detectPattern({ ...BASELINE_VALUES, restingHr: 65 }, 0);
    expect(up.status).toBe("change");
    expect(down.status).toBe("normal");
  });
});

describe("BMI calculator", () => {
  it("uses the same categories as the app", async () => {
    const { bmiStatus, computeBmi } = await import("@/components/site/BmiDemo");
    expect(computeBmi(170, 64)).toBeCloseTo(22.1, 1);
    expect(bmiStatus(18.4)).toBe("Underweight");
    expect(bmiStatus(24.9)).toBe("Normal weight");
    expect(bmiStatus(25)).toBe("Overweight");
    expect(bmiStatus(30)).toBe("Obese");
  });
});
