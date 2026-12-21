import type { Accessor, Setter } from "solid-js";

function Panel(props: { count: Accessor<number>; setCount: Setter<number> }) {
  return (
    <button onClick={() => props.setCount(c => c + 1)}>
      {props.count()}
    </button>
  );
}
