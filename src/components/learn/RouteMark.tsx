/** @jsxImportSource @solidjs/web */
import { RouteIcon } from "@ui/solid/icons";
import { TechIcon } from "@ui/solid/tech-icon";
import type { RouteMarkId } from "./routes";

export default function RouteMark(props: {
  mark?: RouteMarkId | undefined;
  class?: string | undefined;
}) {
  const cls = () => props.class ?? "size-5";
  const mark = props.mark;
  if (mark && "tech" in mark)
    // eslint-disable-next-line solid/components-return-once
    return <TechIcon name={mark.tech} class={cls()} />;
  return (
    <RouteIcon aria-hidden="true" data-lucide={mark?.lucide} class={cls()} />
  );
}
