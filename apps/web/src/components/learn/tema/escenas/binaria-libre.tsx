/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  maximoDeVueltas,
  pasosBusqueda,
  type Reglas,
} from "@lib/study/escenas/busqueda-en-orden";
import { LARGO } from "@lib/study/escenas/busqueda-guiones";
import {
  DiccionarioNarrado,
  type PasoDic,
} from "@lib/study/escenas/diccionario-ordenado";
import {
  Cinta,
  Dato,
  ESCENARIO,
  Regla,
  lineasDe,
  usarAngosto,
} from "./binaria-cinta";
import { Bitacora } from "./binaria-diccionario";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

const CAPACIDAD = 15;
const INICIALES = LARGO.slice(0, 12);

const RETOS = [
  { id: "una", texto: "Encuentra un valor en la primera pregunta." },
  { id: "peor", texto: "Haz una búsqueda con el máximo de preguntas." },
  { id: "no", texto: "Busca un valor que no esté y mira dónde paran lo y hi." },
  { id: "todo", texto: "Inserta un valor que mueva todo el array." },
  { id: "gira", texto: "Enciende un error y consigue que no termine." },
  { id: "pierde", texto: "Con un error, pierde un valor que sí está." },
] as const;

const SWITCHES: readonly { clave: keyof Reglas; texto: string }[] = [
  { clave: "loEnMid", texto: "lo ← mid" },
  { clave: "hiMenos1", texto: "hi ← mid − 1" },
  { clave: "conIgual", texto: "mientras lo ≤ hi" },
];

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  let d = new DiccionarioNarrado(CAPACIDAD, INICIALES);
  const apertura = () =>
    d.inicio(
      "El array es tuyo. Escribe un valor y busca, inserta o borra. Enciende un error cuando quieras romperlo.",
    );
  const r = usarRecorrido<PasoDic>({
    raiz: () => raiz,
    inicial: () => [apertura()],
    libre: true,
    tiempo: 1200,
  });
  const angosto = usarAngosto(() => raiz);
  const [valor, setValor] = createSignal("47");
  const [error, setError] = createSignal("");
  const [reglas, setReglas] = createSignal<Reglas>({});
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const lograr = (id: string) => {
    if (!logrados().has(id)) setLogrados(new Set([...logrados(), id]));
  };
  const leer = () => {
    const x = Number(valor());
    if (valor().trim() === "" || !Number.isInteger(x) || x < 0 || x > 999) {
      setError("Escribe un entero de 0 a 999.");
      return undefined;
    }
    setError("");
    return x;
  };

  const buscar = () => {
    const x = leer();
    if (x === undefined) return;
    const valores = d.ranuras().flatMap((c) => (c ? [c.valor] : []));
    const pasos: PasoDic[] = pasosBusqueda(valores, x, reglas(), {
      apertura: `Buscas ${x}.`,
    }).map((p) => ({
      ...p,
      casillas: d.ranuras(),
      bitacora: d.bitacora,
    }));
    r.agregar(pasos);
    const fin = pasos.at(-1)!;
    if (fin.fase === "igual" && fin.vueltas === 1) lograr("una");
    if (fin.vueltas >= maximoDeVueltas(valores.length)) lograr("peor");
    if (fin.fase === "nada" && !fin.rota) lograr("no");
    if (fin.fase === "gira") lograr("gira");
    if (fin.fase === "nada" && fin.rota) lograr("pierde");
  };
  const insertar = () => {
    const x = leer();
    if (x === undefined) return;
    if (d.n >= CAPACIDAD)
      return void setError(`El array está lleno: caben ${CAPACIDAD} valores.`);
    const n = d.n;
    const pasos = d.insertar(x);
    r.agregar(pasos);
    if (n > 0 && pasos.at(-1)!.movidos === n) lograr("todo");
  };
  const borrar = () => {
    const x = leer();
    if (x !== undefined) r.agregar(d.borrar(x));
  };
  const reiniciar = () => {
    d = new DiccionarioNarrado(CAPACIDAD, INICIALES);
    r.poner([apertura()]);
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-3 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none sm:gap-2">
        <Dato nombre="buscas" valor={String(r.paso().x ?? "·")} />
        <Dato nombre="lo" valor={String(r.paso().lo ?? "·")} />
        <Dato nombre="hi" valor={String(r.paso().hi ?? "·")} />
        <Dato
          nombre="mid"
          valor={String(r.paso().mid ?? "·")}
          activa={r.paso().mid !== undefined}
        />
        <Dato nombre="preguntas" valor={String(r.paso().vueltas)} />
      </div>
      <div class={ESCENARIO}>
        <Regla paso={r.paso} />
        <Cinta paso={r.paso} angosto={angosto} />
      </div>
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            buscar();
          }}
        >
          <label class="flex w-24 flex-col gap-1 type-caption">
            Valor
            <input
              class={CAMPO}
              value={valor()}
              onInput={(e) => setValor(e.currentTarget.value)}
              inputmode="numeric"
              maxlength={3}
              autocomplete="off"
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Buscar
          </button>
          <button type="button" class={BOTON} onClick={insertar}>
            Insertar
          </button>
          <button type="button" class={BOTON} onClick={borrar}>
            Borrar
          </button>
        </form>
        <Show when={error()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {error()}
          </p>
        </Show>
        <div class="flex flex-wrap gap-x-4 type-caption">
          <For each={SWITCHES}>
            {(s) => (
              <label class="flex min-h-11 items-center gap-2 font-mono">
                <input
                  type="checkbox"
                  checked={Boolean(reglas()[s.clave])}
                  onChange={(e) =>
                    setReglas({
                      ...reglas(),
                      [s.clave]: e.currentTarget.checked,
                    })
                  }
                />
                {s.texto}
              </label>
            )}
          </For>
        </div>
        <Retos retos={RETOS} logrados={logrados()} />
        <Show when={r.paso().bitacora.length}>
          <Bitacora filas={r.paso().bitacora} />
        </Show>
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}
