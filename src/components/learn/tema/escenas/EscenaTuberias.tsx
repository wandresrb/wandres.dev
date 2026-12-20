/** @jsxImportSource solid-js */
import { For, Show, batch, createMemo, createSignal } from "solid-js";
import type { Arista, Grafo } from "@lib/study/escenas/alg-grafo";
import {
  DESTINO,
  EJEMPLOS_RED,
  ORIGEN,
  RED,
  TEXTO_RED,
  caminosLibres,
  cuelloDe,
  empujar,
  enCamino,
  flechas,
  flujoDe,
  leerRed,
  residualDe,
  revisar,
  sumarUno,
  trazarReglas,
  trazarVoraz,
  valorDe,
  type Flujo,
  type PasoReglas,
  type PasoVoraz,
  type Residual,
} from "@lib/study/escenas/flujo-maximo";
import type { EstadoArista, EstadoVertice } from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { BOTON, Lateral } from "./comun";
import { CAMPO_RED, NOTA, RedReal } from "./flujo-partes";

export type Capitulo = "reglas" | "voraz";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const CODIGO_REGLAS = [
  { texto: "# un flujo cumple dos reglas:" },
  {
    texto: "para cada arista e:   f[e] ≤ capacidad[e]",
    fases: ["capacidad"],
  },
  {
    texto: "para cada v que no es s ni t:",
    fases: ["conservacion"],
  },
  { texto: "    entra(v) = sale(v)", fases: ["conservacion"] },
  { texto: "valor ← lo que sale de s", fases: ["valor"] },
];

const CODIGO_VORAZ = [
  { texto: "función voraz(red, s, t):" },
  { texto: "    valor ← 0", fases: ["inicio"] },
  {
    texto: "    mientras exista un camino p con espacio:",
    fases: ["busca", "atasco"],
  },
  { texto: "        b ← lo que cabe en p", fases: ["cuello"] },
  { texto: "        mandar b por p", fases: ["aplica"] },
  { texto: "        valor ← valor + b", fases: ["aplica"] },
  { texto: "    devolver valor", fases: ["atasco"] },
];

function Reglas() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(RED);
  const [mano, setMano] = createSignal<Flujo>({});
  const [mejor, setMejor] = createSignal(0);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoReglas>(
    () => raiz,
    () => trazarReglas(RED),
  );
  const paso = r.paso;
  const libreAhora = () => Boolean(paso().libre);
  const flujo = () => (libreAhora() ? mano() : paso().flujo);
  const v = createMemo(() => revisar(g(), flujo()));

  const tocar = (x: Arista) => {
    if (!libreAhora()) return;
    const nuevo = sumarUno(mano(), x);
    const rv = revisar(g(), nuevo);
    batch(() => {
      setMano(nuevo);
      if (rv.valido) setMejor(Math.max(mejor(), rv.llega));
    });
  };
  const enviar = (texto: string) => {
    const l = leerRed(texto);
    if (!l.ok) return setError(l.error);
    batch(() => {
      setError("");
      setG(l.grafo);
      setMano({});
      setMejor(0);
      r.cargar(trazarReglas(l.grafo));
    });
  };
  const oculto = () => Boolean(r.espera());
  const arista = (x: Arista): EstadoArista =>
    !oculto() && v().excedidas.includes(x)
      ? { tono: "alerta", resaltada: true }
      : {};
  const vertice = (id: string): EstadoVertice => {
    if (id === ORIGEN || id === DESTINO) return { detalle: "extremo" };
    const b = v().balance[id];
    const mal = !oculto() && v().descuadrados.includes(id);
    const { entra, sale } = b ?? { entra: 0, sale: 0 };
    return {
      tono: mal ? "alerta" : "normal",
      nota: entra || sale ? `${entra}→${sale}` : undefined,
      detalle: `entran ${entra} y salen ${sale}`,
    };
  };
  const reglas = () => {
    if (oculto()) return "?";
    if (v().excedidas.length) return "Se desborda";
    return v().descuadrados.length
      ? `${v().descuadrados[0]} no cuadra`
      : "Se cumplen";
  };
  const lineas = () =>
    CODIGO_REGLAS.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Sale de s" valor={String(v().sale)} />
        <Dato nombre="Llega a t" valor={String(v().llega)} />
        <Dato
          nombre="Las reglas"
          valor={reglas()}
          activa={!oculto() && !v().valido}
        />
        <Show when={libreAhora()}>
          <Dato nombre="Tu mejor flujo" valor={String(mejor())} />
        </Show>
      </div>
      <RedReal
        g={g}
        flujo={flujo}
        descripcion={() =>
          `Red con ${g().aristas.length} tuberías. Llegan ${v().llega} a t.`
        }
        vertice={vertice}
        arista={arista}
        alElegirArista={libreAhora() ? tocar : undefined}
      />
      <p class={NOTA}>
        Cada número es agua/capacidad: lo que lleva la tubería y lo que le cabe.
        Lo oscuro de dentro es el agua. En un depósito, lo que entra→lo que
        sale.
      </p>
      <CampoDatos
        etiqueta={CAMPO_RED}
        inicial={TEXTO_RED}
        accion="Usar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_RED}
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

function Voraz() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(RED);
  const [mano, setMano] = createSignal<Residual>(residualDe(RED));
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoVoraz>(
    () => raiz,
    () => trazarVoraz(RED),
  );
  const paso = r.paso;
  const libreAhora = () => Boolean(paso().libre);
  const flujo = () => (libreAhora() ? flujoDe(g(), mano()) : paso().flujo);
  const valor = () => (libreAhora() ? valorDe(g(), flujo()) : paso().valor);
  const disponibles = createMemo(() => caminosLibres(g(), mano()));

  const mandar = (c: readonly string[]) =>
    setMano(empujar(mano(), c, cuelloDe(mano(), c), false));
  const enviar = (texto: string) => {
    const l = leerRed(texto);
    if (!l.ok) return setError(l.error);
    batch(() => {
      setError("");
      setG(l.grafo);
      setMano(residualDe(l.grafo));
      r.cargar(trazarVoraz(l.grafo));
    });
  };
  const arista = (x: Arista): EstadoArista => {
    const p = paso();
    if (p.culpa === x) return { tono: "alerta", resaltada: true };
    if (enCamino(p.camino, x.a, x.b)) return { tono: "foco", resaltada: true };
    return {};
  };
  const vertice = (id: string): EstadoVertice => {
    const p = paso();
    if (p.fase === "optimo" && id !== ORIGEN && id !== DESTINO) {
      const b = revisar(g(), p.flujo).balance[id]!;
      return {
        tono: "hecho",
        nota: `${b.entra}→${b.sale}`,
        detalle: `entran ${b.entra} y salen ${b.sale}`,
      };
    }
    return {};
  };
  const lineas = () =>
    CODIGO_VORAZ.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Valor"
          valor={String(valor())}
          activa={paso().fase === "aplica"}
        />
        <Dato
          nombre="Cabe en el camino"
          valor={paso().cuello === undefined ? "—" : String(paso().cuello)}
          activa={paso().fase === "cuello"}
        />
      </div>
      <RedReal
        g={g}
        flujo={flujo}
        descripcion={() =>
          `Valor ${valor()}. ${paso().camino.length ? `Camino ${flechas(paso().camino)}.` : ""}`
        }
        vertice={vertice}
        arista={arista}
      />
      <Show when={libreAhora()}>
        <div class="flex flex-col gap-1">
          <span class="type-caption text-muted-foreground">
            Caminos con espacio: elige uno para mandar lo que quepa
          </span>
          <Show
            when={disponibles().length}
            fallback={
              <p class="m-0 type-body">
                No queda ninguno. Llegaste a {valor()}; el máximo es{" "}
                {paso().maximo}.
              </p>
            }
          >
            <div class="flex flex-wrap gap-1.5">
              <For each={disponibles()}>
                {(c) => (
                  <button type="button" class={BOTON} onClick={() => mandar(c)}>
                    {flechas(c)}: {cuelloDe(mano(), c)}
                  </button>
                )}
              </For>
            </div>
          </Show>
          <button
            type="button"
            class={`${BOTON} self-start`}
            onClick={() => setMano(residualDe(g()))}
          >
            Vaciar la red
          </button>
        </div>
      </Show>
      <p class={NOTA}>Cada tubería muestra agua/capacidad.</p>
      <CampoDatos
        etiqueta={CAMPO_RED}
        inicial={TEXTO_RED}
        accion="Usar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS_RED}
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

export default function EscenaTuberias(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "voraz"} fallback={<Reglas />}>
      <Voraz />
    </Show>
  );
}
