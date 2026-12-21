import { A } from "@solidjs/router";

export default function Menu() {
  return (
    <nav>
      <A href="/" end>Inicio</A>
      <A href="/blog" activeClass="activo" inactiveClass="apagado">Blog</A>
    </nav>
  );
}
