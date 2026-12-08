/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  fmt,
  tablaDistancia,
  trazarBase,
  trazarLlenado,
  trazarSinCambio,
  trazarTeclado,
  type Caso,
  type Celda,
  type PasoEdicion,
  type Via,
} from "@lib/study/escenas/distancia-de-edicion";
import { leerPalabras } from "@lib/study/escenas/programacion-dinamica";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import {
  Alineacion,
  LEYENDA,
  Rejilla,
  usarGeometria,
  type Flecha,
} from "./edicion-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "base" | "recurrencia" | "llenar" | "sin" | "teclado";

type Base = "real" | "ceros";

const LETRAS = 7;

const INICIAL: Record<Capitulo, string> = {
  base: "casa, asas",
  recurrencia: "casa, asas",
  llenar: "casa, asas",
  sin: "abcb, bdcab",
  teclado: "cssa, casa, cosa",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  base: [{ nombre: "marco, arco", texto: "marco, arco" }],
  recurrencia: [
    { nombre: "gato, pato", texto: "gato, pato" },
    { nombre: "sol, luna", texto: "sol, luna" },
  ],
  llenar: [
    { nombre: "marco, arco", texto: "marco, arco" },
    { nombre: "cantar, encanto", texto: "cantar, encanto" },
  ],
  sin: [
    { nombre: "casa, asas", texto: "casa, asas" },
    { nombre: "gato, pato", texto: "gato, pato" },
  ],
  teclado: [
    { nombre: "gsto, gato, gusto", texto: "gsto, gato, gusto" },
    { nombre: "nesa, mesa, pesa", texto: "nesa, mesa, pesa" },
  ],
};

const SOLO: readonly Celda[] = [
  [1, 1],
  [1, 2],
  [2, 1],
  [2, 2],
];

function trazar(c: Capitulo, p: readonly string[], base: Base): PasoEdicion[] {
  const a = p[0]!;
  const b = p[1]!;
  if (c === "base") return trazarBase(a, b);
  if (c === "sin") return trazarSinCambio(a, b);
  if (c === "teclado") return trazarTeclado(a, b, p[2]!);
  if (c === "llenar") return trazarLlenado(a, b, { base });
  const solo = SOLO.filter(([i, j]) => i <= a.length && j <= b.length);
  return trazarLlenado(a, b, { solo, preguntas: solo.slice(-1) });
}

type Linea = { texto: string; clave?: string };

const codigoTabla = (base: Base): Linea[] => [
  { texto: "función distancia(a, b):" },
  { texto: "    d ← matriz de n + 1 filas y m + 1 columnas", clave: "tabla" },
  { texto: "    para i desde 0 hasta n:" },
  {
    texto: `        d[i][0] ← ${base === "real" ? "i" : "0"}`,
    clave: "columna",
  },
  { texto: "    para j desde 0 hasta m:" },
  { texto: `        d[0][j] ← ${base === "real" ? "j" : "0"}`, clave: "fila" },
  { texto: "    para i desde 1 hasta n:" },
  { texto: "        para j desde 1 hasta m:" },
  { texto: "            si a[i − 1] = b[j − 1]:" },
  { texto: "                costo ← 0", clave: "iguales" },
  { texto: "            si no:" },
  { texto: "                costo ← 1", clave: "distintas" },
  {
    texto: "            d[i][j] ← menor(d[i − 1][j − 1] + costo,",
    clave: "menor",
  },
  { texto: "                            d[i − 1][j] + 1,", clave: "menor" },
  { texto: "                            d[i][j − 1] + 1)", clave: "menor" },
  { texto: "    devolver d[n][m]", clave: "fin" },
];

const CODIGO_SIN: Linea[] = [
  { texto: "si a[i − 1] = b[j − 1]:" },
  { texto: "    costo ← 0" },
  { texto: "si no:" },
  { texto: "    costo ← 1", clave: "con" },
  { texto: "    costo ← ∞  # sustituir ya no es una opción", clave: "sin" },
  { texto: "d[i][j] ← menor(d[i − 1][j − 1] + costo," },
  { texto: "                d[i − 1][j] + 1,  # borrar", clave: "copia" },
  { texto: "                d[i][j − 1] + 1)  # insertar", clave: "copia" },
];

const CODIGO_TECLADO: Linea[] = [
  { texto: "si a[i − 1] = b[j − 1]:" },
  { texto: "    costo ← 0" },
  { texto: "si no:" },
  { texto: "    costo ← 1", clave: "uno" },
  { texto: "    costo ← costo_de(a[i − 1], b[j − 1])", clave: "teclado" },
  { texto: "d[i][j] ← menor(d[i − 1][j − 1] + costo," },
  { texto: "                d[i − 1][j] + 1," },
  { texto: "                d[i][j − 1] + 1)" },
];

const VIAS: readonly Via[] = ["diagonal", "arriba", "izquierda"];
const NOMBRE: Record<Caso["op"], string> = {
  copiar: "Copiar",
  sustituir: "Sustituir",
  borrar: "Borrar",
  insertar: "Insertar",
};

export default function EscenaPrefijos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const capitulo = props.capitulo;
  const cuantas = capitulo === "teclado" ? 3 : 2;
  const leer = (t: string) => leerPalabras(t, cuantas, LETRAS);
  const primero = INICIAL[capitulo].split(", ");
  const [palabras, setPalabras] = createSignal<readonly string[]>(primero);
  const [base, setBase] = createSignal<Base>("real");
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoEdicion>(
    () => raiz,
    () => trazar(capitulo, primero, "real"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const geo = usarGeometria(
    ancho,
    () => paso().a.length + 1,
    () => paso().b.length + 1,
  );
  const real = createMemo(() => tablaDistancia(paso().a, paso().b));
  const menor = () => Math.min(...(paso().casos ?? []).map((c) => c.total));
  const gana = () => paso().casos?.find((c) => c.total === menor());
  const flechas = (): Flecha[] => {
    const celda = paso().celda;
    if (!celda) return [];
    return (paso().casos ?? []).map((c) => {
      const f: Flecha = { de: c.de, hasta: celda };
      if (!oculto() && c === gana()) f.oro = true;
      return f;
    });
  };
  const caso = (v: Via) => paso().casos?.find((c) => c.via === v);

  const enviar = (t: string) => {
    const l = leer(t);
    if (!l.ok) return setError(l.error);
    setError("");
    setPalabras(l.palabras);
    r.cargar(trazar(capitulo, l.palabras, base()));
  };

  const activas = (): readonly string[] => {
    if (oculto()) return [];
    const p = paso();
    if (p.linea !== "celda") return [p.linea];
    const [i, j] = p.celda!;
    return [p.a[i - 1] === p.b[j - 1] ? "iguales" : "distintas", "menor"];
  };
  const lineas = () => {
    const codigo =
      capitulo === "sin"
        ? CODIGO_SIN
        : capitulo === "teclado"
          ? CODIGO_TECLADO
          : codigoTabla(base());
    return codigo.map((l) => ({
      texto: l.texto,
      activa:
        l.clave !== undefined &&
        (activas().includes(l.clave) ||
          (l.clave === "columna" && activas().includes("base")) ||
          (l.clave === "fila" && activas().includes("base"))),
    }));
  };
  const conCasos = capitulo === "recurrencia" || capitulo === "llenar";
  const ultima = () => paso().celda;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show when={conCasos}>
          <For each={VIAS}>
            {(v) => {
              const c = () => caso(v);
              return (
                <Dato
                  nombre={
                    c()
                      ? NOMBRE[c()!.op]
                      : v === "diagonal"
                        ? "Copiar o sustituir"
                        : v === "arriba"
                          ? "Borrar"
                          : "Insertar"
                  }
                  valor={
                    c()
                      ? `${fmt(c()!.valor)} + ${fmt(c()!.costo)} = ${oculto() ? "?" : fmt(c()!.total)}`
                      : "·"
                  }
                  activa={!oculto() && c() !== undefined && c() === gana()}
                />
              );
            }}
          </For>
        </Show>
        <Show when={capitulo === "base"}>
          <Dato
            nombre="Celda"
            valor={ultima() ? `d[${ultima()![0]}][${ultima()![1]}]` : "·"}
          />
          <Dato
            nombre="Compara"
            valor={
              paso().prefijo
                ? `${paso().a.slice(0, paso().prefijo![0]) || "∅"} · ${paso().b.slice(0, paso().prefijo![1]) || "∅"}`
                : "·"
            }
            activa
          />
        </Show>
        <Show when={capitulo === "sin"}>
          <Dato
            nombre="Distancia"
            valor={
              paso().distancia === undefined || oculto()
                ? "?"
                : fmt(paso().distancia!)
            }
            activa={paso().comunes !== undefined}
          />
          <Dato
            nombre="Letras comunes"
            valor={paso().comunes === undefined ? "·" : String(paso().comunes)}
          />
        </Show>
        <Show when={capitulo === "teclado"}>
          <For each={palabras().slice(1)}>
            {(p, k) => {
              const v = () => paso().puntajes?.[k()];
              return (
                <Dato
                  nombre={`Hasta ${p}`}
                  valor={v() === undefined ? "·" : fmt(v()!)}
                  activa={paso().b === p}
                />
              );
            }}
          </For>
        </Show>
      </div>

      <Rejilla
        a={() => paso().a}
        b={() => paso().b}
        t={() => paso().t}
        geo={geo}
        celda={() => paso().celda}
        flechas={flechas}
        camino={() => paso().camino}
        prefijo={() => paso().prefijo}
        mala={(i, j) => {
          if (capitulo !== "llenar" || base() === "real") return false;
          const v = paso().t[i]?.[j];
          return v !== undefined && v !== real()[i]?.[j];
        }}
        etiqueta={() =>
          `Tabla de ${paso().a} contra ${paso().b}, con ${
            paso()
              .t.flat()
              .filter((v) => v !== undefined).length
          } celdas escritas.`
        }
      />

      <Show when={capitulo === "sin"}>
        <Alineacion
          a={() => paso().a}
          b={() => paso().b}
          columnas={() => paso().columnas}
          largo={() => paso().largo || 1}
          lienzo={geo.lienzo}
        />
        <p class="m-0 type-caption text-muted-foreground whitespace-pre-wrap">
          {LEYENDA}
        </p>
      </Show>

      <Show when={capitulo === "llenar"}>
        <p class="m-0 type-caption text-muted-foreground">
          Cada flecha es un caso: la dorada es el que gana.
          {base() === "ceros"
            ? " Un número con ! no es la distancia real."
            : ""}
        </p>
        <Selector
          etiqueta="Caso base"
          opciones={[
            { id: "real", nombre: "d[i][0] = i, d[0][j] = j" },
            { id: "ceros", nombre: "Todo en cero" },
          ]}
          valor={base}
          alElegir={(v) => {
            setBase(v);
            r.cargar(trazar(capitulo, palabras(), v));
          }}
        />
      </Show>

      <CampoDatos
        etiqueta={
          capitulo === "teclado"
            ? `Lo que escribiste y dos palabras que propone el corrector, hasta ${LETRAS} letras`
            : `Tus dos palabras, hasta ${LETRAS} letras cada una`
        }
        inicial={INICIAL[capitulo]}
        accion="Llenar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[capitulo]}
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
