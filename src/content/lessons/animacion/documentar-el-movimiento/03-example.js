// scripts/generar-tokens.mjs
import { readFileSync, writeFileSync } from "node:fs";

const t = JSON.parse(readFileSync("tokens/movimiento.json", "utf8"));
const bez = (c) => `cubic-bezier(${c.join(", ")})`;

const completo = [
  ...Object.entries(t.duracion).map(([k, v]) => `  --mov-${k}: ${v}ms;`),
  ...Object.entries(t.curva).map(([k, v]) => `  --mov-${k}: ${bez(v)};`),
  `  --mov-paso: ${t.escalonado.paso}ms;`,
  `  --mov-distancia: 1;`,
].join("\n");

// La version reducida: duraciones acortadas, curvas neutras, sin desplazamiento.
const reducido = [
  ...Object.keys(t.duracion).map((k) => `    --mov-${k}: ${k === "instante" ? 0 : 120}ms;`),
  ...Object.keys(t.curva).map((k) => `    --mov-${k}: linear;`),
  `    --mov-paso: 0ms;`,
  `    --mov-distancia: 0;`,
].join("\n");

writeFileSync(
  "src/estilos/movimiento.css",
  `/* Generado desde tokens/movimiento.json. No editar a mano. */\n` +
  `:root {\n${completo}\n}\n\n` +
  `@media (prefers-reduced-motion: reduce) {\n  :root {\n${reducido}\n  }\n}\n`
);

writeFileSync(
  "src/estilos/movimiento.js",
  `// Generado desde tokens/movimiento.json. No editar a mano.\n` +
  `export const movimiento = ${JSON.stringify(t, null, 2)};\n` +
  `export const curva = (n) => "cubic-bezier(" + movimiento.curva[n].join(", ") + ")";\n`
);
