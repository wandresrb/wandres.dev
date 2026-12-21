/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TECH, techIcon, type TechId, type TechMark } from "../primitives/tech";

export type { TechId };

export interface TechIconProps extends JSX.SvgSVGAttributes<SVGSVGElement> {
  name: TechId;
  labelled?: boolean;
}

export function TechIcon(props: TechIconProps) {
  const rest = omit(props, "name", "labelled", "class", "aria-label");
  const mark = (): TechMark => TECH[props.name];
  const label = () =>
    props["aria-label"] ?? (props.labelled ? mark().title : undefined);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      data-slot="tech-icon"
      data-tech={props.name}
      role={label() ? "img" : undefined}
      aria-label={label()}
      aria-hidden={label() ? undefined : "true"}
      class={cn("shrink-0", props.class)}
      {...rest}
    >
      <Show
        when={techIcon(props.name)}
        fallback={
          <text
            x="12"
            y="12"
            text-anchor="middle"
            dominant-baseline="central"
            font-size={(mark().monogram?.length ?? 0) > 2 ? "8" : "11"}
            font-weight="600"
            class="font-mono"
          >
            {mark().monogram}
          </text>
        }
      >
        {(icon) => <path d={icon().path} />}
      </Show>
    </svg>
  );
}
