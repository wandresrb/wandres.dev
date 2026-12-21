function Dialogo(props: { onCerrar: () => void; children: JSX.Element }) {
  let caja!: HTMLDivElement;
  const previo = document.activeElement as HTMLElement | null;

  onMount(() => {
    caja.querySelector<HTMLElement>(
      "button, [href], input, select, textarea, [tabindex]",
    )?.focus();
  });
  onCleanup(() => previo?.focus()); // devuelve el foco a quien abrio

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") props.onCerrar();
    if (e.key === "Tab") atraparFoco(caja, e);
  };

  return (
    <div class="overlay" style={{ "z-index": 1000 }} onClick={props.onCerrar} onKeyDown={onKey}>
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        onClick={(e) => e.stopPropagation()}
      >
        {props.children}
      </div>
    </div>
  );
}
