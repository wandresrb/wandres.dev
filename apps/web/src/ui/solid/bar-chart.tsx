/** @jsxImportSource solid-js */
import { cn } from "cn";
import { For, Show, splitProps } from "solid-js";
import { formatNumber } from "../primitives/chart";
import { ChartFrame, type ChartProps } from "./chart";
import { styled } from "./style";

export interface BarChartDatum {
  label: string;
  value: number;
}

export interface BarChartProps extends Omit<ChartProps, "table"> {
  data: BarChartDatum[];
  highlight?: number;
  columns: [string, string];
  format?: (value: number) => string;
}

export function BarChart(props: BarChartProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "data",
    "highlight",
    "columns",
    "format",
  ]);
  const format = (value: number) => (local.format ?? formatNumber)(value);
  const marked = () => local.highlight ?? local.data.length - 1;
  const top = () => Math.max(0, ...local.data.map((datum) => datum.value)) || 1;
  return (
    <ChartFrame
      class={cn("h-40 w-full", local.class)}
      table={{
        columns: local.columns,
        rows: local.data.map((datum) => [datum.label, format(datum.value)]),
      }}
      {...rest}
    >
      <div
        aria-hidden="true"
        class="grid size-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2 type-data text-muted-foreground"
      >
        <div class="flex flex-col justify-between pt-5 text-right">
          <span>{format(top())}</span>
          <span>{format(0)}</span>
        </div>
        <div class="grid min-h-0 auto-cols-[minmax(0,1fr)] grid-flow-col gap-2 border-b border-border pt-5">
          <For each={local.data}>
            {(datum, index) => (
              <div
                class="relative flex items-end justify-center"
                title={`${datum.label}: ${format(datum.value)}`}
              >
                <div
                  class={cn(
                    "relative w-full max-w-6 rounded-t bg-chart-1",
                    index() !== marked() && "opacity-45",
                  )}
                  ref={styled(() => ({
                    height: `${(datum.value / top()) * 100}%`,
                  }))}
                >
                  <Show when={index() === marked()}>
                    <span class="absolute inset-x-0 bottom-full mb-0.5 text-center text-foreground">
                      {format(datum.value)}
                    </span>
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
        <div />
        <div class="grid auto-cols-[minmax(0,1fr)] grid-flow-col gap-2 pt-1">
          <For each={local.data}>
            {(datum, index) => (
              <span
                class={cn(
                  "truncate text-center",
                  index() === marked() && "text-foreground",
                )}
              >
                {datum.label}
              </span>
            )}
          </For>
        </div>
      </div>
    </ChartFrame>
  );
}
