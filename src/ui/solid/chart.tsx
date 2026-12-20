/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { formatNumber } from "../primitives/chart";
import { styled } from "./style";

export interface ChartTableData {
  caption?: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface ChartProps extends JSX.HTMLAttributes<HTMLDivElement> {
  "aria-label": string;
}

export function ChartFrame(props: ChartProps & { table?: ChartTableData }) {
  const rest = omit(props, "class", "aria-label", "table", "children");
  return (
    <div data-slot="chart" class={cn("relative", props.class)} {...rest}>
      <div
        role="img"
        aria-label={props["aria-label"]}
        data-slot="chart-canvas"
        class="size-full"
      >
        {props.children}
      </div>
      <Show when={props.table}>{(table) => <ChartTable {...table()} />}</Show>
    </div>
  );
}

export function ChartTable(props: ChartTableData) {
  return (
    <table data-slot="chart-table" class="sr-only">
      <Show when={props.caption}>
        <caption>{props.caption}</caption>
      </Show>
      <thead>
        <tr>
          <For each={props.columns}>
            {(column) => <th scope="col">{column}</th>}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.rows}>
          {(row) => (
            <tr>
              <For each={row}>
                {(cell, index) => {
                  const text =
                    typeof cell === "number" ? formatNumber(cell) : cell;
                  return (
                    <Show when={index() === 0} fallback={<td>{text}</td>}>
                      <th scope="row">{text}</th>
                    </Show>
                  );
                }}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

export interface ChartLegendItem {
  label: string;
  value?: string | number;
  color: string;
  shape?: "dot" | "line";
}

export interface ChartLegendProps extends JSX.HTMLAttributes<HTMLUListElement> {
  items: ChartLegendItem[];
}

export function ChartLegend(props: ChartLegendProps) {
  const rest = omit(props, "class", "items");
  return (
    <ul
      data-slot="chart-legend"
      class={cn(
        "m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0",
        props.class,
      )}
      {...rest}
    >
      <For each={props.items}>
        {(item) => (
          <li class="flex items-center gap-1.5 type-caption text-muted-foreground">
            <span
              aria-hidden="true"
              class={cn(
                "shrink-0",
                item.shape === "line" ? "h-0.5 w-3" : "size-2 rounded-full",
              )}
              ref={styled(() => ({ background: item.color }))}
            />
            {item.label}
            <Show when={item.value !== undefined}>
              <span class="type-data text-foreground">
                {typeof item.value === "number"
                  ? formatNumber(item.value)
                  : item.value}
              </span>
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
}
