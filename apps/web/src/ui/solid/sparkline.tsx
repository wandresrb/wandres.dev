/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import { ChartFrame, type ChartProps } from "./chart";
import { styled } from "./style";

export interface SparklineProps extends ChartProps {
  values: number[];
}

export function Sparkline(props: SparklineProps) {
  const local = props;
  const rest = omit(props, "class", "values");
  const points = () => {
    const values = local.values;
    const low = Math.min(...values);
    const span = Math.max(...values) - low;
    return values.map((value, index) => ({
      x: values.length > 1 ? (index / (values.length - 1)) * 100 : 50,
      y: span ? 100 - ((value - low) / span) * 100 : 50,
    }));
  };
  const last = () => points().at(-1);
  return (
    <ChartFrame class={cn("h-8 w-24", local.class)} {...rest}>
      <div class="relative size-full p-1.5">
        <div class="relative size-full">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            class="size-full overflow-visible"
          >
            <polyline
              points={points()
                .map((point) => `${point.x},${point.y}`)
                .join(" ")}
              fill="none"
              stroke="var(--muted-foreground)"
              stroke-width="2"
              stroke-linejoin="round"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <span
            aria-hidden="true"
            class="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-1 ring-2 ring-card"
            ref={styled(() => ({
              left: `${last()?.x}%`,
              top: `${last()?.y}%`,
            }))}
          />
        </div>
      </div>
    </ChartFrame>
  );
}
