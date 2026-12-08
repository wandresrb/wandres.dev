/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  buscarEnDisco,
  grande,
  leerBusqueda,
  type Carril,
  type PasoBusqueda,
} from "@lib/study/escenas/datos-masivos";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

const CODIGO = [
  "función binaria(clave):",
  "    lo ← 0",
  "    hi ← N − 1",
  "    mientras lo ≤ hi:",
  "        mid ← ⌊(lo + hi) / 2⌋",
  "        leer el bloque de mid",
  "        descartar la mitad que no sirve",
  "función buscar_b_tree(clave):",
  "    nodo ← raíz",
  "    mientras nodo no sea hoja:",
  "        leer nodo  # un bloque",
  "        nodo ← el hijo que cubre clave",
];

const CARRIL = 82;
const CUADRO = 14;

export default function EscenaDescenso() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const inicial = "10^9, 1000, 999999999";
  const r = usarPasos<PasoBusqueda>(
    () => raiz,
    () => buscarEnDisco({ N: 1e9, B: 1000, clave: 999999999 }),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const largo = () => ancho() - 40;
  const b = () => paso().busqueda;
  const total = () => {
    const fin = r.pasos().at(-1)!;
    return Math.max(fin.binaria.transferencias, fin.arbol.transferencias);
  };
  const cuadro = () =>
    Math.min(CUADRO, Math.max(3, (largo() + 2) / Math.max(1, total()) - 2));

  const enviar = (texto: string) => {
    const l = leerBusqueda(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(buscarEnDisco(l.busqueda));
  };
  const lineas = () =>
    CODIGO.map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().fase === "lee" && [5, 10].includes(k),
    }));

  const dibujar = (nombre: string, c: () => Carril, y: number) => (
    <g>
      <text x={0} y={y + 14} class="fill-current text-[14px]">
        {nombre}
      </text>
      <text
        x={largo()}
        y={y + 14}
        text-anchor="end"
        class="fill-current font-mono text-[13px]"
      >
        quedan {grande(c().hi - c().lo + 1)}
      </text>
      <rect
        x={0}
        y={y + 22}
        width={largo()}
        height={20}
        rx="5"
        stroke-width="1.5"
        class="escena-cubeta"
      />
      <rect
        x={Math.min(largo() - 4, (c().lo / b().N) * largo())}
        y={y + 22}
        width={Math.max(4, ((c().hi - c().lo + 1) / b().N) * largo())}
        height={20}
        rx="4"
        class="fill-gold transition-all duration-300"
      />
      <For each={Array.from({ length: c().transferencias }, (_, t) => t)}>
        {(t) => (
          <rect
            x={t * (cuadro() + 2)}
            y={y + 50}
            width={cuadro()}
            height={CUADRO}
            rx="2"
            class="fill-foreground/50"
          />
        )}
      </For>
    </g>
  );

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="N" valor={grande(b().N)} />
        <Dato nombre="B" valor={grande(b().B)} />
        <Dato
          nombre="Binaria"
          valor={String(paso().binaria.transferencias)}
          activa={paso().fase === "lee" && !paso().binaria.listo}
        />
        <Dato
          nombre="B-tree"
          valor={String(paso().arbol.transferencias)}
          activa={paso().fase === "lee" && !paso().arbol.listo}
        />
      </div>

      <svg
        role="img"
        aria-label={`Dos búsquedas en un archivo de ${grande(b().N)} registros. Binaria: ${paso().binaria.transferencias} transferencias. B-tree: ${paso().arbol.transferencias}.`}
        viewBox={`0 0 ${largo()} ${CARRIL * 2}`}
        class="h-auto w-full text-foreground"
      >
        {dibujar("Búsqueda binaria", () => paso().binaria, 0)}
        {dibujar("B-tree", () => paso().arbol, CARRIL)}
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        La barra es el archivo y el oro, lo que aún puede contener la clave.
        Cada cuadro es una transferencia.
      </p>

      <CampoDatos
        etiqueta="N, B, posición que buscas"
        inicial={inicial}
        accion="Buscar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Bloques pequeños", texto: "10^9, 16, 999999999" },
          { nombre: "Archivo pequeño", texto: "1000, 10, 7" },
          { nombre: "Más datos", texto: "10^12, 1000, 5" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
