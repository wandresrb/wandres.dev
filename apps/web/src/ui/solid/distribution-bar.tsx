/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { For, omit } from "solid-js";
import { formatNumber } from "../primitives/chart";
import { ChartLegend, type ChartProps } from "./chart";
import { styled } from "./style";

export type DistributionTone = "success" | "warning" | "destructive" | "info";

export interface DistributionSegment {
  label: string;
  value: number;
  tone?: DistributionTone;
}

export interface DistributionBarProps extends Omit<ChartProps, "aria-label"> {
  segments: DistributionSegment[];
  "aria-label"?: string;
}

function cssColor(segment: DistributionSegment, index: number): string {
  return `var(--${segment.tone ?? `chart-${index + 1}`})`;
}

export function DistributionBar(props: DistributionBarProps) {
  const local = props;
  const rest = omit(props, "class", "segments", "aria-label");
  const total = () =>
    local.segments.reduce((sum, segment) => sum + segment.value, 0);
  return (
    <div
      data-slot="distribution-bar"
      class={cn("flex flex-col gap-2", local.class)}
      {...rest}
    >
      <div
        role="img"
        aria-label={
          local["aria-label"] ??
          local.segments
            .map(
              (segment) => `${segment.label}: ${formatNumber(segment.value)}`,
            )
            .join(", ")
        }
        class="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        <For each={local.segments}>
          {(segment, index) => (
            <span
              hidden={segment.value <= 0}
              title={`${segment.label}: ${formatNumber(segment.value)} (${formatNumber(segment.value / (total() || 1), { style: "percent" })})`}
              class="h-full min-w-0"
              ref={styled(() => ({
                flex: `${segment.value} 1 0`,
                background: cssColor(segment, index()),
              }))}
            />
          )}
        </For>
      </div>
      <ChartLegend
        items={local.segments.map((segment, index) => ({
          label: segment.label,
          value: segment.value,
          color: cssColor(segment, index),
        }))}
      />
    </div>
  );
}
