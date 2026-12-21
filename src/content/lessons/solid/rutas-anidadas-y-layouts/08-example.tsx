// src/routes/panel/ajustes.tsx — sublayout de /panel/ajustes
import type { RouteSectionProps } from "@solidjs/router";

export default function LayoutAjustes(props: RouteSectionProps) {
  return (
    <section class="ajustes">
      <nav>Perfil · Seguridad</nav>
      <div class="panel-ajustes">{props.children}</div>
    </section>
  );
}
