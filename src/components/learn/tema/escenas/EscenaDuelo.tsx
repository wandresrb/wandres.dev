/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  CLAVES_ATAQUE,
  CLAVES_EJEMPLO,
  M_CHICO,
  P,
  P_CHICO,
  guionDeSorteos,
  leerClaves,
  trazarAtaque,
  trazarBarrido,
  trazarFuncion,
  trazarRam,
  trazarSorteo,
  type FaseTabla,
  type Funcion,
  type PasoTabla,
} from "@lib/study/escenas/hashing-universal";
import { BOTON, Lateral } from "./comun";
import { numeroAlAzar } from "@lib/azar";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "ataque" | "barrido" | "sorteo" | "filtrada" | "ram" | "funcion";

type Linea = { texto: string; fases?: readonly FaseTabla[] };

const INSERTAR: Linea[] = [
  { texto: "función insertar(t, clave):" },
  { texto: "    c ← h(clave)" },
  { texto: "    para cada y en t[c]:" },
  { texto: "        si y = clave: devolver  # una comparación" },
  { texto: "    agregar clave a t[c]" },
];

const HASH: Linea[] = [
  { texto: "función h(x):" },
  { texto: "    u ← a × x" },
  { texto: "    v ← u + b" },
  { texto: "    r ← v mod p" },
  { texto: "    devolver r mod m" },
];

const TEXTO: Linea[] = [
  { texto: "función h(palabra):" },
  { texto: "    v ← 0" },
  { texto: "    para cada letra en palabra:" },
  { texto: "        v ← (a × v + código(letra)) mod p" },
  { texto: "    devolver v mod m" },
];

const ATACAR: Linea[] = [
  { texto: "función atacar(h):" },
  { texto: "    para cada x de 0 a 96:", fases: ["barrido"] },
  { texto: "        anotar h(x)", fases: ["barrido"] },
  { texto: "    llena ← la posición con más claves", fases: ["barrido"] },
  { texto: "    enviar 12 claves de llena", fases: ["elige"] },
];

const ORDEN: Linea[] = [
  { texto: "claves ← las del atacante", fases: ["vacia", "espera"] },
  { texto: "a ← sortear entre 1 y p − 1", fases: ["sorteo"] },
  { texto: "b ← sortear entre 0 y p − 1", fases: ["sorteo"] },
  { texto: "insertar claves con h", fases: ["sorteo", "fin"] },
];

const FILTRADA: Linea[] = [
  { texto: "a ← sortear entre 1 y p − 1", fases: ["vacia", "sorteo"] },
  { texto: "b ← sortear entre 0 y p − 1", fases: ["vacia", "sorteo"] },
  { texto: "# el atacante lee a y b" },
  { texto: "claves ← atacar(h)", fases: ["sorteo"] },
  { texto: "insertar claves con h", fases: ["sorteo", "fin"] },
];

const FICHA = 21;
const FILA = 24;
const TOPE = 34;
const CABEZA = 32;
const CUADRO = 40;
const SEMILLA = 7;
const SORTEOS = 5;

const texto = CLAVES_ATAQUE.join(", ");

function inicial(c: Capitulo): PasoTabla[] {
  if (c === "ataque") return trazarAtaque(CLAVES_ATAQUE);
  if (c === "barrido") return trazarBarrido(13, 45);
  if (c === "ram") return trazarRam(25);
  if (c === "funcion")
    return trazarFuncion(
      { a: 3, b: 2, p: P_CHICO, m: M_CHICO },
      CLAVES_EJEMPLO,
    );
  return trazarSorteo(
    CLAVES_ATAQUE,
    guionDeSorteos(SEMILLA, SORTEOS),
    c === "filtrada",
  );
}

export default function EscenaDuelo(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const r = usarPasos<PasoTabla>(
    () => raiz,
    () => inicial(c),
  );
  const ancho = usarAncho(() => raiz);
  const [error, setError] = createSignal("");
  const [errorF, setErrorF] = createSignal("");
  const [visto, setVisto] = createSignal(c === "filtrada");
  let claves: readonly number[] =
    c === "funcion" ? CLAVES_EJEMPLO : CLAVES_ATAQUE;
  let funcion: Funcion = { a: 3, b: 2, p: P_CHICO, m: M_CHICO };
  let semilla = SEMILLA;
  const paso = r.paso;
  const lienzo = () => ancho() - 40;

  const celda = () => lienzo() / paso().m;
  const filas = createMemo(() => Math.max(4, ...r.pasos().map((p) => p.mayor)));
  const alto = () => TOPE + CABEZA + 4 + filas() * FILA + 6;
  const anchoFicha = () => Math.min(64, celda() - 8);
  const todas = createMemo(() => {
    const vistas = new Set<number>();
    for (const p of r.pasos()) {
      for (const cadena of p.cubetas) for (const k of cadena) vistas.add(k);
      if (p.entra !== undefined) vistas.add(p.entra);
    }
    return [...vistas];
  });
  const lugares = createMemo(() => {
    const mapa = new Map<number, { x: number; y: number }>();
    paso().cubetas.forEach((cadena, b) =>
      cadena.forEach((k, f) =>
        mapa.set(k, {
          x: b * celda() + (celda() - anchoFicha()) / 2,
          y: TOPE + CABEZA + 4 + f * FILA,
        }),
      ),
    );
    return mapa;
  });
  const xEntrada = () => (lienzo() - anchoFicha()) / 2;

  const sortear = () => {
    r.cargar(trazarSorteo(claves, guionDeSorteos(semilla, SORTEOS), visto()));
  };
  const enviarClaves = (t: string) => {
    const max = c === "funcion" ? P_CHICO - 1 : P - 1;
    const l = leerClaves(t, max, c === "funcion" ? 8 : 12);
    if (!l.ok) return setError(l.error);
    setError("");
    claves = l.valores;
    if (c === "ataque") r.cargar(trazarAtaque(claves));
    else if (c === "funcion") r.cargar(trazarFuncion(funcion, claves));
    else sortear();
  };
  const enviarFuncion = (t: string) => {
    const l = leerNumeros(t, {
      min: 0,
      max: c === "funcion" ? P_CHICO - 1 : P - 1,
      largoMin: 2,
      largoMax: 2,
    });
    const poner = c === "funcion" ? setErrorF : setError;
    if (!l.ok)
      return poner("Escribe a y b, dos enteros entre 0 y el primo menos 1.");
    const [a, b] = l.valores as [number, number];
    if (a === 0)
      return poner(
        "a debe ser al menos 1: con a = 0 todas las claves darían lo mismo.",
      );
    poner("");
    if (c === "barrido") return r.cargar(trazarBarrido(a, b));
    funcion = { a, b, p: P_CHICO, m: M_CHICO };
    r.cargar(trazarFuncion(funcion, claves));
  };
  const enviarRam = (t: string) => {
    const limpio = t.trim().toLowerCase();
    if (/^\d+$/.test(limpio) && Number(limpio) < P) {
      setError("");
      return r.cargar(trazarRam(Number(limpio)));
    }
    if (/^[a-z]{1,8}$/.test(limpio)) {
      setError("");
      return r.cargar(trazarRam(limpio));
    }
    setError(
      "Escribe un entero de 0 a 96, o una palabra de hasta 8 letras, sin tildes.",
    );
  };

  const bloque = () => {
    if (c === "barrido") return ATACAR;
    if (c === "sorteo" || c === "filtrada") return visto() ? FILTRADA : ORDEN;
    const codigo = paso().codigo;
    return codigo === "hash" ? HASH : codigo === "texto" ? TEXTO : INSERTAR;
  };
  const lineas = () =>
    bloque().map((l, k) => ({
      texto: l.texto,
      activa:
        !r.espera() &&
        (l.fases ? l.fases.includes(paso().fase) : paso().lineas.includes(k)),
    }));

  const nombre = () =>
    `Tabla de ${paso().m} posiciones con ${paso().cubetas.flat().length} claves. La cadena más larga tiene ${paso().mayor}.`;
  const porFila = () => Math.max(3, Math.floor(lienzo() / (CUADRO + 4)));
  const altoOps = () =>
    Math.max(1, Math.ceil(paso().ops.length / porFila())) * (CUADRO + 4) + 4;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={d().oculto && r.espera() ? "·" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <Show
        when={c === "ram"}
        fallback={
          <svg
            role="img"
            aria-label={nombre()}
            viewBox={`0 0 ${lienzo()} ${alto()}`}
            class="h-auto w-full text-foreground"
          >
            <For keyed={false} each={paso().cubetas}>
              {(_, b) => (
                <g>
                  <rect
                    x={b * celda() + 2}
                    y={TOPE}
                    width={celda() - 4}
                    height={alto() - TOPE - 2}
                    rx="10"
                    stroke-width="1.5"
                    data-foco={paso().foco === b ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={b * celda() + celda() / 2}
                    y={TOPE + 20}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[14px] font-semibold"
                  >
                    {b}
                  </text>
                </g>
              )}
            </For>
            <For each={todas()}>
              {(k) => {
                const lugar = () => lugares().get(k);
                const entrando = () => !lugar() && paso().entra === k;
                return (
                  <Vuelo
                    x={() => lugar()?.x ?? xEntrada()}
                    y={() => lugar()?.y ?? 4}
                    class={[
                      "transition-opacity duration-200",
                      lugar() || entrando() ? "opacity-100" : "opacity-0",
                    ]}
                  >
                    <rect
                      width={anchoFicha()}
                      height={FICHA}
                      rx="6"
                      stroke-width="1.5"
                      class={
                        entrando() ||
                        paso().foco ===
                          paso().cubetas.findIndex((q) => q.includes(k))
                          ? "fill-gold/20 stroke-gold transition-colors duration-200"
                          : "fill-card stroke-border transition-colors duration-200"
                      }
                    />
                    <text
                      x={anchoFicha() / 2}
                      y={15}
                      text-anchor="middle"
                      class="fill-current font-mono text-[13px] font-semibold"
                    >
                      {k}
                    </text>
                  </Vuelo>
                );
              }}
            </For>
            <Show when={paso().entra !== undefined}>
              <text
                x={xEntrada() + anchoFicha() + 8}
                y={19}
                class="fill-muted-foreground text-[13px]"
              >
                entra
              </text>
            </Show>
          </svg>
        }
      >
        <svg
          role="img"
          aria-label={`${paso().ops.length} operaciones entre palabras hasta ahora.`}
          viewBox={`0 0 ${lienzo()} ${altoOps()}`}
          class="h-auto w-full text-foreground"
        >
          <For keyed={false} each={paso().ops}>
            {(o, k) => (
              <g>
                <rect
                  x={(k % porFila()) * (CUADRO + 4) + 2}
                  y={Math.floor(k / porFila()) * (CUADRO + 4) + 2}
                  width={CUADRO}
                  height={CUADRO}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={k >= paso().ops.length - 1 ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={(k % porFila()) * (CUADRO + 4) + 2 + CUADRO / 2}
                  y={Math.floor(k / porFila()) * (CUADRO + 4) + 27}
                  text-anchor="middle"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {o()}
                </text>
              </g>
            )}
          </For>
        </svg>
      </Show>

      <Show when={c === "sorteo" || c === "filtrada"}>
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            class={BOTON}
            onClick={() => {
              semilla = numeroAlAzar(1e9);
              sortear();
            }}
          >
            Sortear otras funciones
          </button>
          <label class="flex min-h-11 items-center gap-2 type-caption">
            <input
              type="checkbox"
              checked={visto()}
              onChange={(e) => {
                setVisto(e.currentTarget.checked);
                flush();
                sortear();
              }}
            />
            El atacante ve el sorteo (el error)
          </label>
        </div>
      </Show>

      <Show when={c === "ataque" || c === "sorteo" || c === "filtrada"}>
        <CampoDatos
          etiqueta="Tus claves, de 0 a 96"
          inicial={texto}
          accion="Insertar"
          error={error}
          alEnviar={enviarClaves}
          ejemplos={[
            { nombre: "Resto 1", texto },
            { nombre: "Múltiplos de 8", texto: "0, 8, 16, 24, 32, 40, 48, 56" },
            { nombre: "Consecutivas", texto: "10, 11, 12, 13, 14, 15, 16, 17" },
          ]}
        />
      </Show>
      <Show when={c === "barrido"}>
        <CampoDatos
          etiqueta="Tu función: a, b"
          inicial="13, 45"
          accion="Atacar"
          error={error}
          alEnviar={enviarFuncion}
          ejemplos={[
            { nombre: "a = 3, b = 2", texto: "3, 2" },
            { nombre: "a = 41, b = 7", texto: "41, 7" },
            { nombre: "x mod 8", texto: "1, 0" },
          ]}
        />
      </Show>
      <Show when={c === "ram"}>
        <CampoDatos
          etiqueta="Una clave: un número o una palabra"
          inicial="25"
          accion="Contar"
          error={error}
          alEnviar={enviarRam}
          ejemplos={[
            { nombre: "25", texto: "25" },
            { nombre: "gato", texto: "gato" },
            { nombre: "wandres", texto: "wandres" },
          ]}
        />
      </Show>
      <Show when={c === "funcion"}>
        <CampoDatos
          etiqueta="a, b"
          inicial="3, 2"
          accion="Usar"
          error={errorF}
          alEnviar={enviarFuncion}
          ejemplos={[
            { nombre: "a = 3, b = 2", texto: "3, 2" },
            { nombre: "a = 7, b = 5", texto: "7, 5" },
          ]}
        />
        <CampoDatos
          etiqueta="Tus claves, de 0 a 16"
          inicial={CLAVES_EJEMPLO.join(", ")}
          accion="Insertar"
          error={error}
          alEnviar={enviarClaves}
        />
      </Show>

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
