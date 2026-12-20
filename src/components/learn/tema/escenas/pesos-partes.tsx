/** @jsxImportSource @solidjs/web */

export function Rayado(props: { id: string }) {
  return (
    <defs>
      <pattern
        id={props.id}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="8" height="8" class="fill-destructive/15" />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="8"
          stroke-width="3"
          class="stroke-destructive/70"
        />
      </pattern>
    </defs>
  );
}
