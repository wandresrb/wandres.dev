/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { For, omit } from "solid-js";
import {
  activityRange,
  activityWeeks,
  formatDate,
  type ActivityDay,
  type ActivityLevel,
} from "../primitives/chart";
import { ChartFrame, type ChartProps } from "./chart";
import { styled } from "./style";

export type { ActivityDay, ActivityLevel };

export interface ActivityCalendarProps extends Omit<ChartProps, "aria-label"> {
  days: ActivityDay[];
  end: string;
  weeks?: number;
  today?: string;
  levelLabels?: [string, string, string, string];
  "aria-label"?: string;
}

const CELL = 18;
const LEFT = 22;
const TOP = 20;
const LEVELS = [
  "bg-muted",
  "bg-chart-scale-1",
  "bg-chart-scale-2",
  "bg-chart-scale-3",
];
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];

export function ActivityCalendar(props: ActivityCalendarProps) {
  const local = props;
  const rest = omit(
    props,
    "class",
    "days",
    "end",
    "weeks",
    "today",
    "levelLabels",
    "aria-label",
  );
  const weeks = () => local.weeks ?? 12;
  const range = () => activityRange(local.days, local.end, weeks());
  const summary = () => {
    const days = range();
    const studied = days.filter((day) => day.level > 0).length;
    return `${studied} de ${days.length} días con estudio`;
  };
  const labels = () =>
    local.levelLabels ?? ["Sin estudio", "Poco", "Bastante", "Mucho"];
  const monthLabels = () => {
    let previous = "";
    return activityWeeks(range()).map((week) => {
      const month = formatDate(week.start, { month: "short" });
      const label = month === previous ? "" : month;
      previous = month;
      return label;
    });
  };
  return (
    <div
      data-slot="activity-calendar"
      class={cn("flex flex-col gap-2", local.class)}
    >
      <ChartFrame
        ref={styled(() => ({
          width: `${LEFT + weeks() * CELL + 2}px`,
          height: `${TOP + 7 * CELL + 2}px`,
        }))}
        aria-label={local["aria-label"] ?? summary()}
        table={{
          columns: ["Semana", "Días con estudio"],
          rows: activityWeeks(range()).map((week) => [
            `Semana del ${formatDate(week.start)}`,
            `${week.studied} de ${week.total}`,
          ]),
        }}
        {...rest}
      >
        <div
          aria-hidden="true"
          class="grid grid-rows-[20px_repeat(7,18px)] text-[11px] text-muted-foreground"
          ref={styled(() => ({
            "grid-template-columns": `${LEFT}px repeat(${weeks()}, ${CELL}px)`,
          }))}
        >
          <span />
          <For each={monthLabels()}>
            {(label) => (
              <span class="self-start whitespace-nowrap leading-4">
                {label}
              </span>
            )}
          </For>
          <For each={WEEKDAYS}>
            {(name, row) => (
              <span
                class="col-start-1 flex items-center leading-none"
                ref={styled(() => ({ "grid-row": row() + 2 }))}
              >
                {name}
              </span>
            )}
          </For>
          <For each={range()}>
            {(day, index) => (
              <span
                class={cn(
                  "m-0.5 size-3.5 rounded-[3px]",
                  LEVELS[day.level],
                  day.date === local.today &&
                    "outline-2 -outline-offset-2 outline-foreground",
                )}
                title={`${formatDate(day.date, { weekday: "short", day: "numeric", month: "short" })}: ${labels()[day.level]}`}
                ref={styled(() => ({
                  "grid-column": Math.floor(index() / 7) + 2,
                  "grid-row": (index() % 7) + 2,
                }))}
              />
            )}
          </For>
        </div>
      </ChartFrame>
      <p
        aria-hidden="true"
        class="m-0 flex items-center gap-1 type-caption text-muted-foreground"
      >
        Menos
        <For each={[0, 1, 2, 3]}>
          {(level) => (
            <span class={cn("size-3.5 rounded-[3px]", LEVELS[level])} />
          )}
        </For>
        Más
      </p>
    </div>
  );
}
