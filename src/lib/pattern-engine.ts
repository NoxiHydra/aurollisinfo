/**
 * The Aurollis baseline and pattern rules, reduced to what the info site's
 * interactive demos need: one personal baseline per signal, one recent average,
 * and how many days the change has lasted.
 */

export type MetricKey = "sleepHours" | "steps" | "waterMl" | "restingHr";
export type ChangeLevel = "normal" | "mild" | "significant";
export type PatternStatus = "normal" | "change" | "important";

export interface MetricMeta {
  key: MetricKey;
  label: string;
  unit: string;
  /** Which direction of change counts as a possible concern. */
  adverseDirection: "down" | "up";
  decimals: number;
  /** The person's own usual value and how much it normally varies. */
  baseline: number;
  spread: number;
  min: number;
  max: number;
  step: number;
}

export const METRICS: Record<MetricKey, MetricMeta> = {
  sleepHours: { key: "sleepHours", label: "Sleep", unit: "h", adverseDirection: "down", decimals: 1, baseline: 7.4, spread: 0.5, min: 3, max: 10, step: 0.1 },
  steps: { key: "steps", label: "Activity", unit: "steps", adverseDirection: "down", decimals: 0, baseline: 7800, spread: 900, min: 1000, max: 14000, step: 100 },
  waterMl: { key: "waterMl", label: "Hydration", unit: "ml", adverseDirection: "down", decimals: 0, baseline: 2100, spread: 250, min: 600, max: 3600, step: 50 },
  restingHr: { key: "restingHr", label: "Resting heart rate", unit: "BPM", adverseDirection: "up", decimals: 0, baseline: 72, spread: 2.5, min: 55, max: 95, step: 1 },
};

export const METRIC_KEYS = Object.keys(METRICS) as MetricKey[];

export type RecentValues = Record<MetricKey, number>;

export const BASELINE_VALUES: RecentValues = {
  sleepHours: METRICS.sleepHours.baseline,
  steps: METRICS.steps.baseline,
  waterMl: METRICS.waterMl.baseline,
  restingHr: METRICS.restingHr.baseline,
};

const MILD_Z = 1;
const SIGNIFICANT_Z = 2;

export interface MetricChange {
  key: MetricKey;
  label: string;
  level: ChangeLevel;
  direction: "up" | "down" | "flat";
  baseline: number;
  recent: number;
  /** Percentage change of the recent average against the personal baseline. */
  deviationPct: number;
  /** Standardised change, signed so positive always means "possible concern". */
  adverseZ: number;
  /** Share of the overall pattern this signal explains (0-1). */
  contribution: number;
}

export interface PatternResult {
  status: PatternStatus;
  /** 0-100 pattern strength. Not a medical confidence value. */
  strength: number;
  strengthLabel: "Weak" | "Moderate" | "Strong";
  durationDays: number;
  persistent: boolean;
  changes: MetricChange[];
  drivers: MetricChange[];
  headline: string;
  summary: string;
}

export function deviationPct(baseline: number, recent: number): number {
  return baseline === 0 ? 0 : ((recent - baseline) / baseline) * 100;
}

export function levelFor(adverseZ: number): ChangeLevel {
  if (adverseZ >= SIGNIFICANT_Z) return "significant";
  if (adverseZ >= MILD_Z) return "mild";
  return "normal";
}

export function detectPattern(recent: RecentValues, durationDays: number): PatternResult {
  let adverseSum = 0;
  const changes: MetricChange[] = METRIC_KEYS.map((key) => {
    const meta = METRICS[key];
    const value = recent[key];
    const rawZ = (value - meta.baseline) / meta.spread;
    const adverseZ = meta.adverseDirection === "down" ? -rawZ : rawZ;
    const pct = deviationPct(meta.baseline, value);
    const adverse = Math.max(0, adverseZ);
    adverseSum += adverse;
    return {
      key,
      label: meta.label,
      level: levelFor(adverseZ),
      direction: Math.abs(pct) < 2 ? "flat" : value > meta.baseline ? "up" : "down",
      baseline: meta.baseline,
      recent: value,
      deviationPct: pct,
      adverseZ,
      contribution: adverse,
    };
  });

  for (const change of changes) {
    change.contribution = adverseSum > 0 ? change.contribution / adverseSum : 0;
  }
  changes.sort((a, b) => b.contribution - a.contribution);

  const drivers = changes.filter((c) => c.level !== "normal");
  const significantCount = changes.filter((c) => c.level === "significant").length;
  const strength = Math.min(100, Math.round((adverseSum / 6) * 100));
  const strengthLabel = strength >= 66 ? "Strong" : strength >= 33 ? "Moderate" : "Weak";
  const persistent = durationDays >= 3 && drivers.length >= 2;

  let status: PatternStatus;
  if (persistent && (significantCount >= 1 || drivers.length >= 3)) status = "important";
  else if (drivers.length >= 2 || significantCount >= 1) status = "change";
  else status = "normal";

  const headline =
    status === "important"
      ? "Your recent measurements show a persistent change from your usual baseline."
      : status === "change"
        ? "Something has changed from your normal pattern."
        : "Your recent pattern looks consistent with your usual baseline.";

  const driverText = drivers.map((d) => d.label.toLowerCase()).join(", ");
  const days = Math.max(durationDays, 1);
  const summary =
    status === "normal"
      ? "All tracked signals sit inside your own typical range over the last 7 days."
      : `${drivers.length} signal${drivers.length > 1 ? "s" : ""} moved outside your personal range (${driverText}) across the last ${days} day${days > 1 ? "s" : ""}.`;

  return { status, strength, strengthLabel, durationDays, persistent, changes, drivers, headline, summary };
}

export interface ActionPlan {
  now: string[];
  today: string[];
  monitor: string[];
  seekHelp: string[];
}

const NOW: Record<MetricKey, string> = {
  sleepHours: "Plan an earlier wind-down tonight and avoid screens for the 30 minutes before bed.",
  steps: "Take a short, gentle walk if you feel up to it — no need to push hard.",
  waterMl: "Drink a glass of water now and keep one within reach.",
  restingHr: "Sit down, rest for a few minutes, then re-measure while calm.",
};

const TODAY: Record<MetricKey, string> = {
  sleepHours: "Notice daytime tiredness, focus dips, and what shortened your sleep.",
  steps: "Notice whether lower activity is by choice, schedule, or low energy.",
  waterMl: "Keep an eye on thirst, dry mouth, and headaches.",
  restingHr: "Notice caffeine, stress, heat, illness symptoms, or poor sleep.",
};

const MONITOR: Record<MetricKey, string> = {
  sleepHours: "Log sleep for the next 3 nights and watch it return toward your range.",
  steps: "Track daily steps and compare with your personal baseline, not a global goal.",
  waterMl: "Track hydration daily until it is back inside your usual range.",
  restingHr: "Measure resting heart rate at the same time each morning.",
};

export const DISCLAIMER =
  "This pattern can have many possible explanations. It does not indicate a diagnosis.";

export function buildActionPlan(pattern: PatternResult): ActionPlan {
  if (pattern.status === "normal") {
    return {
      now: ["Nothing to change — your signals sit inside your own typical range."],
      today: ["Keep your usual routine and log measurements as normal."],
      monitor: ["Aurollis keeps comparing each new day against your personal baseline and will flag a change."],
      seekHelp: ["If you notice symptoms that this app does not measure, still consider speaking with a healthcare professional."],
    };
  }

  const keys = pattern.drivers.map((d) => d.key);
  const pick = (map: Record<MetricKey, string>) => keys.map((k) => map[k]).slice(0, 3);
  const seekHelp = [
    "Consider speaking with a healthcare professional or a trusted adult if this pattern persists for more than a few days or worries you.",
    "Seek help sooner if you also have symptoms such as fever, chest pain, breathlessness, fainting, or severe pain.",
  ];
  if (pattern.status === "important") {
    seekHelp.unshift(
      `This change has lasted about ${pattern.durationDays} days — a good reason to mention it to someone you trust.`,
    );
  }
  return { now: pick(NOW), today: pick(TODAY), monitor: pick(MONITOR), seekHelp };
}

export function formatMetric(key: MetricKey, value: number): string {
  const meta = METRICS[key];
  const text = meta.decimals === 0 ? Math.round(value).toLocaleString("en-US") : value.toFixed(meta.decimals);
  return `${text} ${meta.unit}`;
}

/** Ready-made scenarios for the demos. */
export const SCENARIOS: Record<PatternStatus, { recent: RecentValues; durationDays: number }> = {
  normal: { recent: { sleepHours: 7.3, steps: 7900, waterMl: 2050, restingHr: 72 }, durationDays: 0 },
  change: { recent: { sleepHours: 6.2, steps: 6500, waterMl: 2000, restingHr: 73 }, durationDays: 2 },
  important: { recent: { sleepHours: 5.1, steps: 4200, waterMl: 1600, restingHr: 79 }, durationDays: 4 },
};
