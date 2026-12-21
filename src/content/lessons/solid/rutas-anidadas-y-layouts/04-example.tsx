// src/routes/blog.tsx
import type { RouteSectionProps } from "@solidjs/router";

export default function LayoutBlog(props: RouteSectionProps) {
  return (
    <div class="blog">
      <aside>
        <h2>Secciones</h2>
        <nav>...</nav>
      </aside>
      <main>{props.children}</main>
    </div>
  );
}
