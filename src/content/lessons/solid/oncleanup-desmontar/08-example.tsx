function Tema() {
  const consulta = window.matchMedia("(prefers-color-scheme: dark)");
  const alCambiar = (e: MediaQueryListEvent) => aplicarTema(e.matches);
  consulta.addEventListener("change", alCambiar);
  onCleanup(() => consulta.removeEventListener("change", alCambiar));
  return <div>...</div>;
}
