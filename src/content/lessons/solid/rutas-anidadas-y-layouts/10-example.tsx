// src/routes/blog.tsx
import { createSignal } from "solid-js";
import type { RouteSectionProps } from "@solidjs/router";

export default function LayoutBlog(props: RouteSectionProps) {
  // Este estado sobrevive a la navegacion entre articulos:
  const [abierta, setAbierta] = createSignal(true);
  return (
    <div classList={{ blog: true, "con-panel": abierta() }}>
      <aside>
        <button onClick={() => setAbierta((v) => !v)}>Alternar panel</button>
      </aside>
      <main>{props.children}</main>
    </div>
  );
}
