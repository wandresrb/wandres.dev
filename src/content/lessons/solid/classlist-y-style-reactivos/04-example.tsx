function Barra(props: { progreso: number; color: string }) {
  return (
    <div
      class="barra"
      style={{
        width: `${props.progreso}%`,       // valor numerico dinamico, con unidad
        "background-color": props.color,     // nombre CSS en kebab-case
        "--brillo": props.progreso > 80 ? "1.2" : "1", // variable CSS reactiva
      }}
    />
  );
}
