/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { Foto } from "@lib/study/escenas/tries";
import { Trie, trieCon } from "@lib/study/escenas/tries";
import {
  ERRORES_LIBRE,
  camino,
  datosDe,
  erroresDe,
  lineasDe,
  type ErrorLibre,
  type PasoClase,
} from "@lib/study/escenas/tries-guiones";
import { radixCon } from "@lib/study/escenas/tries-radix";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Arbol, escalaDe, usarAngosto } from "./trie-arbol";

const RETOS = [
  { id: "cero", texto: "Inserta una palabra que no cree ningún nodo." },
  { id: "tronco", texto: "Inserta una palabra que comparta 3 letras o más." },
  { id: "tres", texto: "Escribe un prefijo con 3 sugerencias o más." },
  { id: "respeta", texto: "Borra una palabra sin que se vaya ningún nodo." },
  { id: "poda", texto: "Borra una palabra y poda 2 nodos o más." },
  {
    id: "perdida",
    texto:
      "Activa el olvido de la marca, inserta una palabra y búscala: no estará.",
  },
] as const;

const CAMPO =
  "min-h-11 w-full min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-lg text-foreground focus-ring";

const INICIALES = ["sal", "sala", "sol"];
const TOPE_NODOS = 36;
const LARGO = 12;
const SUGERENCIAS = 8;
const VALIDA = /^[a-zñ]+$/;

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal<ErrorLibre>("ninguno");
  const [texto, setTexto] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [compacto, setCompacto] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [version, setVersion] = createSignal(0);
  const sembrar = (e: ErrorLibre) => {
    const nuevo = trieCon(INICIALES);
    nuevo.errores = erroresDe(e);
    return nuevo;
  };
  let t: Trie = sembrar(error());
  const metidas = new Set(INICIALES);

  const apertura = (): PasoClase[] => [
    {
      foto: t.foto(),
      cursor: t.raiz.id,
      camino: [t.raiz.id],
      texto:
        "El trie es tuyo. Escribe arriba: las sugerencias salen en cada tecla. Luego inserta, busca o borra.",
    },
  ];
  const r = usarRecorrido<PasoClase>({
    raiz: () => raiz,
    inicial: apertura,
    libre: true,
    tiempo: 650,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (...ids: string[]) =>
    setLogrados(new Set([...logrados(), ...ids]));

  const sugerencias = createMemo(() => {
    version();
    const p = texto();
    if (!p) return [];
    return t.listar(p, SUGERENCIAS);
  });
  const escribir = (v: string) => {
    setTexto(v.trim().toLowerCase());
    if (sugerencias().length >= 3) lograr("tres");
  };

  const vista = createMemo<PasoClase>(() => {
    version();
    const p = texto();
    if (!p || r.sonando()) return r.paso();
    const sub = t.foto().nodos.find((n) => n.palabra === p)?.id;
    return { ...camino(t, p, r.paso().texto), sub };
  });
  const verRadix = createMemo(() => {
    version();
    return compacto() ? radixCon(t.palabras()) : undefined;
  });
  const foto = (): Foto => verRadix()?.foto() ?? vista().foto ?? t.foto();
  const vistaArbol = () => (verRadix() ? {} : vista());
  const escala = createMemo(() =>
    escalaDe([...r.pasos().flatMap((p) => (p.foto ? [p.foto] : [])), foto()]),
  );

  const operar = (op: "insertar" | "contiene" | "borrar") => {
    const p = texto();
    if (!VALIDA.test(p) || p.length > LARGO) {
      setAviso(
        `Escribe solo letras de la a a la z, hasta ${LARGO}, sin tildes.`,
      );
      return;
    }
    if (op === "insertar" && t.tamano + p.length > TOPE_NODOS) {
      setAviso("El árbol ya no cabe aquí. Borra algo o reinicia.");
      return;
    }
    setAviso("");
    setCompacto(false);
    const estaba = t.contiene(p);
    const antes = t.tamano;
    const pasos = t.grabar(() =>
      op === "insertar"
        ? t.insertar(p)
        : op === "contiene"
          ? t.contiene(p)
          : t.borrar(p),
    );
    const hechos: string[] = [];
    const ultimo = pasos.at(-1)!;
    if (op === "insertar") {
      metidas.add(p);
      if (!estaba && t.tamano === antes && ultimo.fase === "marca")
        hechos.push("cero");
      if (
        ultimo.nuevos > 0 &&
        pasos.filter((x) => x.fase === "baja").length >= 3
      )
        hechos.push("tronco");
    }
    if (
      op === "contiene" &&
      !ultimo.resultado &&
      metidas.has(p) &&
      error() === "sinMarca"
    )
      hechos.push("perdida");
    if (op === "borrar" && estaba) {
      if (t.tamano === antes) hechos.push("respeta");
      if (antes - t.tamano >= 2) hechos.push("poda");
      metidas.delete(p);
    }
    lograr(...hechos);
    setTexto("");
    setVersion(version() + 1);
    r.agregar(pasos);
  };

  const reiniciar = (e = error()) => {
    t = sembrar(e);
    metidas.clear();
    INICIALES.forEach((p) => metidas.add(p));
    setTexto("");
    setAviso("");
    setCompacto(false);
    setVersion(version() + 1);
    r.poner(apertura());
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <form
        class="trie-cuadro flex flex-col gap-2 rounded-2xl p-3 sm:p-4"
        onSubmit={(e) => {
          e.preventDefault();
          operar("insertar");
        }}
      >
        <label class="flex flex-col gap-1 type-caption text-muted-foreground">
          Autocompletar
          <input
            class={CAMPO}
            value={texto()}
            onInput={(e) => escribir(e.currentTarget.value)}
            maxlength={LARGO}
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="sal"
          />
        </label>
        <ul
          aria-label="Sugerencias"
          aria-live="polite"
          class="m-0 flex min-h-8 list-none flex-wrap gap-1.5 p-0"
        >
          <For each={sugerencias()}>
            {(s) => (
              <li>
                <button
                  type="button"
                  class="escena-estacion min-h-8 rounded-lg px-2 font-mono text-sm focus-ring"
                  onClick={() => setTexto(s)}
                >
                  <span class="font-semibold">
                    {s.slice(0, texto().length)}
                  </span>
                  <span class="text-muted-foreground">
                    {s.slice(texto().length)}
                  </span>
                </button>
              </li>
            )}
          </For>
        </ul>
        <div class="flex flex-wrap gap-2">
          <button type="submit" class={PRINCIPAL}>
            Insertar
          </button>
          <button
            type="button"
            class={BOTON}
            onClick={() => operar("contiene")}
          >
            Buscar
          </button>
          <button type="button" class={BOTON} onClick={() => operar("borrar")}>
            Borrar
          </button>
        </div>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
      </form>
      <Datos
        datos={
          verRadix()
            ? [
                { nombre: "nodos del trie", valor: String(t.tamano) },
                {
                  nombre: "compacto",
                  valor: String(verRadix()!.tamano),
                  activa: true,
                },
              ]
            : datosDe(vista())
        }
      />
      <Arbol
        vista={vistaArbol}
        foto={foto}
        escala={escala}
        angosto={angosto}
        etiqueta={`Tu árbol, con ${foto().nodos.length - 1} nodos.`}
      />
      <div class="flex flex-col gap-1 border-t border-border pt-3">
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={compacto()}
            onChange={(e) => {
              setCompacto(e.currentTarget.checked);
            }}
          />
          Ver el trie compactado
        </label>
        <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
          <legend class="type-caption text-muted-foreground">
            Error que se activa
          </legend>
          <div class="flex flex-wrap gap-x-5">
            <For each={Object.keys(ERRORES_LIBRE) as ErrorLibre[]}>
              {(e) => (
                <label class="flex min-h-11 items-center gap-2 type-body-sm">
                  <input
                    type="radio"
                    name="error-libre"
                    checked={error() === e}
                    onChange={() => {
                      setError(e);
                      reiniciar(e);
                    }}
                  />
                  {ERRORES_LIBRE[e]}
                </label>
              )}
            </For>
          </div>
        </fieldset>
      </div>
      <Retos retos={RETOS} logrados={logrados()} />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} reiniciar={() => reiniciar()} />
      </Lateral>
    </div>
  );
}
