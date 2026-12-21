import { mergeProps, useContext } from "solid-js";

function Card(props: CardProps) {
  const tema = useContext(TemaContext); // objeto reactivo del proveedor
  const p = mergeProps(
    { padding: "1rem", radio: "8px" }, // 1. defaults del componente
    tema.card,                          // 2. sobrescribe el tema
    props,                              // 3. gana siempre la llamada
  );
  return <div style={{ padding: p.padding, "border-radius": p.radio }}>{p.children}</div>;
}
