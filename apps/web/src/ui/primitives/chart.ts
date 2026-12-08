const numbers = new Map<string, Intl.NumberFormat>();

export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  const key = JSON.stringify(options ?? {});
  let format = numbers.get(key);
  if (!format) {
    format = new Intl.NumberFormat("es-ES", options);
    numbers.set(key, format);
  }
  return format.format(value);
}

const DAY = 86_400_000;

function toDay(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year!, month! - 1, day!) / DAY;
}

function toDate(day: number): string {
  return new Date(day * DAY).toISOString().slice(0, 10);
}

function weekday(day: number): number {
  return (new Date(day * DAY).getUTCDay() + 6) % 7;
}

const dates = new Map<string, Intl.DateTimeFormat>();

export function formatDate(
  date: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
): string {
  const key = JSON.stringify(options);
  let format = dates.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat("es-ES", { ...options, timeZone: "UTC" });
    dates.set(key, format);
  }
  return format.format(new Date(toDay(date) * DAY)).replace(".", "");
}

export type ActivityLevel = 0 | 1 | 2 | 3;

export interface ActivityDay {
  date: string;
  level: ActivityLevel;
}

export function activityRange(
  days: ActivityDay[],
  end: string,
  weeks: number,
): ActivityDay[] {
  const levels = new Map(days.map((day) => [day.date, day.level]));
  const last = toDay(end);
  const first = last - weekday(last) - 7 * (weeks - 1);
  const range: ActivityDay[] = [];
  for (let day = first; day <= last; day++) {
    const date = toDate(day);
    range.push({ date, level: levels.get(date) ?? 0 });
  }
  return range;
}

export interface ActivityWeek {
  start: string;
  studied: number;
  total: number;
}

export function activityWeeks(range: ActivityDay[]): ActivityWeek[] {
  const weeks: ActivityWeek[] = [];
  range.forEach((day, index) => {
    if (index % 7 === 0) weeks.push({ start: day.date, studied: 0, total: 0 });
    const week = weeks[weeks.length - 1]!;
    week.total++;
    if (day.level > 0) week.studied++;
  });
  return weeks;
}
