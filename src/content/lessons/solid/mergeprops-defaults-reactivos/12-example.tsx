const p = mergeProps(
  { estilo: { color: "gris", peso: "normal" } },
  { estilo: { color: "rojo" } }, // reemplaza TODO estilo, peso se pierde
);
p.estilo; // { color: "rojo" } — no { color: "rojo", peso: "normal" }
