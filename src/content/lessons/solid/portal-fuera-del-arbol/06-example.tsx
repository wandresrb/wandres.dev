import { Portal } from "solid-js/web";
import { createSignal, Show } from "solid-js";

function ConTooltip(props: { children: JSX.Element; texto: string }) {
  const [rect, setRect] = createSignal<DOMRect>();
  let ancla!: HTMLSpanElement;
  return (
    <>
      <span
        ref={ancla}
        onMouseEnter={() => setRect(ancla.getBoundingClientRect())}
        onMouseLeave={() => setRect(undefined)}
      >
        {props.children}
      </span>
      <Show when={rect()}>
        {(r) => (
          <Portal>
            <div role="tooltip" style={{ position: "fixed", top: `${r().bottom}px`, left: `${r().left}px` }}>
              {props.texto}
            </div>
          </Portal>
        )}
      </Show>
    </>
  );
}
