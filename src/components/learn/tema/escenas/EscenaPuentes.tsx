/** @jsxImportSource solid-js */
import { Match, Show, Switch, batch, createMemo, createSignal } from "solid-js";
import type { Arista, Caja, Grafo } from "@lib/study/escenas/alg-grafo";
import {
  DESTINO,
  EJEMPLOS_RED,
  ORIGEN,
  RED,
  TEXTO_RED,
  colocarRed,
  corteDe,
  cortes,
  leerRed,
  llaves,
  trazarCapacidad,
  trazarCertificado,
  trazarCota,
  type PasoCapacidad,
  type PasoCertificado,
  type PasoCota,
} from "@lib/study/escenas/flujo-maximo";
import type { EstadoArista, EstadoVertice } from "./alg-grafo";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import { Lateral } from "./comun";
import { Manchas } from "./expansion-partes";
import {
  CAMPO_RED,
  NOTA,
  RedReal,
  RedResidual,
  ReglaCortes,
} from "./flujo-partes";

export type Capitulo = "capacidad" | "cota" | "certificado";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const CODIGO_CORTE = [
  "función capacidad(S):",
  "    suma ← 0",
  "    para cada arista u → v:",
  "        si u está en S y v no está en S:",
  "            suma ← suma + capacidad[u → v]",
  "    devolver suma",
];

const CODIGO_COTA = [
  "# para cualquier flujo f y cualquier corte (S, T):",
  "valor(f) ≤ capacidad(S, T)",
  "# si son iguales, los dos son óptimos",
];

const CODIGO_CERTIFICADO = [
  "S ← lo alcanzable desde s en residual",
  "T ← el resto",
  "para cada arista u → v entre los dos grupos:",
  "    si va de S a T: f = capacidad",
  "    si va de T a S: f = 0",
  "devolver valor = capacidad(S, T)",
];

function Sombra(props: {
  g: () => Grafo;
  caja: Caja;
  lado: () => readonly string[];
}) {
  return (
    <Manchas
      lugares={colocarRed(props.g(), props.caja)}
      trozos={() => [props.lado()]}
      aristas={() => props.g().aristas}
      solos
    />
  );
}

const tonoLado = (lado: readonly string[], v: string): EstadoVertice => ({
  detalle: lado.includes(v) ? "en S" : "en T",
});

function Capacidad() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(RED);
  const [mio, setMio] = createSignal<readonly string[]>([ORIGEN]);
  const [menor, setMenor] = createSignal<number>();
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCapacidad>(
    () => raiz,
    () => trazarCapacidad(RED),
  );
  const paso = r.paso;
  const libreAhora = () => Boolean(paso().libre);
  const lado = () => (libreAhora() ? mio() : paso().lado);
  const c = createMemo(() => corteDe(g(), lado()));
  const anotar = (s: readonly string[], d: Grafo) => {
    const v = corteDe(d, s).capacidad;
    const m = menor();
    setMenor(m === undefined ? v : Math.min(m, v));
  };
  const tocar = (v: string) => {
    const nuevo = mio().includes(v)
      ? mio().filter((x) => x !== v)
      : [...mio(), v];
    batch(() => {
      setMio(nuevo);
      anotar(nuevo, g());
    });
  };
  const enviar = (texto: string) => {
    const l = leerRed(texto);
    if (!l.ok) return setError(l.error);
    batch(() => {
      setError("");
      setG(l.grafo);
      setMio([ORIGEN]);
      setMenor(undefined);
      r.cargar(trazarCapacidad(l.grafo));
    });
  };
  const arista = (x: Arista): EstadoArista => ({
    rotulo: String(x.peso),
    ...(c().cruzan.includes(x)
      ? { tono: "foco" as const, resaltada: true }
      : c().regresan.includes(x)
        ? { tono: "apagada" as const }
        : {}),
  });
  const lineas = () =>
    CODIGO_CORTE.map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().ver && (k === 3 || k === 4),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="S" valor={llaves(lado())} />
        <Dato
          nombre="Capacidad del corte"
          valor={paso().ver ? String(c().capacidad) : "?"}
          activa={paso().ver}
        />
        <Show when={libreAhora()}>
          <Dato
            nombre="El menor que viste"
            valor={String(menor() ?? c().capacidad)}
          />
        </Show>
      </div>
      <RedReal
        g={g}
        flujo={() => ({})}
        descripcion={() =>
          `Corte con S igual a ${llaves(lado())}. ${
            paso().ver ? `Capacidad ${c().capacidad}.` : ""
          }`
        }
        detras={(caja) => <Sombra g={g} caja={caja} lado={lado} />}
        vertice={(v) => tonoLado(lado(), v)}
        arista={arista}
        alElegirVertice={tocar}
        elegible={(v) => libreAhora() && v !== ORIGEN && v !== DESTINO}
      />
      <p class={NOTA}>
        Lo sombreado es S; lo demás, T. Dorado: va de S a T y cuenta. Punteado:
        va de T a S y no cuenta.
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

function Cota() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(RED);
  const [lado, setLado] = createSignal<readonly string[]>(
    RED.vertices.filter((v) => v !== DESTINO),
  );
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCota>(
    () => raiz,
    () => trazarCota(RED),
  );
  const paso = r.paso;
  const todos = createMemo(() => cortes(g()));
  const menor = createMemo(() => Math.min(...todos().map((c) => c.capacidad)));
  const c = createMemo(() => corteDe(g(), lado()));
  const enviar = (texto: string) => {
    const l = leerRed(texto);
    if (!l.ok) return setError(l.error);
    batch(() => {
      setError("");
      setG(l.grafo);
      setLado(l.grafo.vertices.filter((v) => v !== DESTINO));
      r.cargar(trazarCota(l.grafo));
    });
  };
  const tocar = (v: string) =>
    setLado(
      lado().includes(v) ? lado().filter((x) => x !== v) : [...lado(), v],
    );
  const arista = (x: Arista): EstadoArista =>
    c().cruzan.includes(x) ? { tono: "foco" } : {};
  const lineas = () =>
    CODIGO_COTA.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === 1,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Flujo"
          valor={String(paso().valor)}
          activa={paso().fase === "aplica"}
        />
        <Dato nombre="Tu corte" valor={String(c().capacidad)} />
        <Dato
          nombre="El menor corte"
          valor={String(menor())}
          activa={paso().fase === "encuentro"}
        />
      </div>
      <RedReal
        g={g}
        flujo={() => paso().flujo}
        alto={(ancho) => (ancho < 480 ? 236 : 260)}
        descripcion={() =>
          `Flujo de valor ${paso().valor} y corte de capacidad ${c().capacidad}.`
        }
        detras={(caja) => <Sombra g={g} caja={caja} lado={lado} />}
        vertice={(v) => tonoLado(lado(), v)}
        arista={arista}
        alElegirVertice={tocar}
        elegible={(v) => !r.espera() && v !== ORIGEN && v !== DESTINO}
      />
      <ReglaCortes
        todos={todos}
        flujo={() => paso().valor}
        marca={() => c().capacidad}
      />
      <p class={NOTA}>
        La barra dorada es tu corte: toca un depósito para cambiarlo. El número
        sobre una barra dice cuántos cortes valen lo mismo.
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

function Certificado() {
  let raiz: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(RED);
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCertificado>(
    () => raiz,
    () => trazarCertificado(RED),
  );
  const paso = r.paso;
  const real = () => paso().vista === "real";
  const c = createMemo(() => corteDe(g(), paso().lado));
  const enviar = (texto: string) => {
    const l = leerRed(texto);
    if (!l.ok) return setError(l.error);
    batch(() => {
      setError("");
      setG(l.grafo);
      r.cargar(trazarCertificado(l.grafo));
    });
  };
  const arista = (x: Arista): EstadoArista => {
    if (paso().foco === x) return { tono: "foco", resaltada: true };
    return c().cruzan.includes(x) ? { tono: "hecha" } : {};
  };
  const lineas = () =>
    CODIGO_CERTIFICADO.map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        (paso().fase === "alcanza" || paso().fase === "inicio"
          ? k === 0
          : paso().fase === "cierra"
            ? k === 1
            : paso().fase === "fin"
              ? k === 5
              : paso().foco && c().cruzan.includes(paso().foco!)
                ? k === 3
                : paso().foco
                  ? k === 4
                  : k === 2),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="S" valor={llaves(paso().lado)} />
        <Dato nombre="Flujo" valor={String(paso().valor)} />
        <Dato
          nombre="Capacidad del corte"
          valor={paso().fase === "fin" ? String(paso().capacidad) : "?"}
          activa={paso().fase === "fin"}
        />
      </div>
      <Show
        when={real()}
        fallback={
          <RedResidual
            g={g}
            r={() => paso().r}
            camino={() => []}
            brilla={(x) => paso().arco?.[0] === x.a && paso().arco?.[1] === x.b}
            descripcion={() =>
              `Red residual; se alcanza ${llaves(paso().lado)}.`
            }
            vertice={(v) =>
              paso().lado.includes(v)
                ? { tono: "hecho", detalle: "alcanzado" }
                : v === DESTINO
                  ? { tono: "apagado", detalle: "sin alcanzar" }
                  : {}
            }
          />
        }
      >
        <RedReal
          g={g}
          flujo={() => paso().flujo}
          descripcion={() => `Corte S igual a ${llaves(paso().lado)}.`}
          detras={(caja) => (
            <Sombra g={g} caja={caja} lado={() => paso().lado} />
          )}
          vertice={(v) => tonoLado(paso().lado, v)}
          arista={arista}
        />
      </Show>
      <p class={NOTA}>
        {real()
          ? "Lo sombreado es S. Cada tubería muestra agua/capacidad."
          : "Cada número es lo que aún se puede mover por esa arista. Las punteadas son de regreso."}
      </p>
      <CampoDatos
        etiqueta={CAMPO_RED}
        inicial={TEXTO_RED}
        accion="Demostrar"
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

export default function EscenaPuentes(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Capacidad />}>
      <Match when={props.capitulo === "cota"}>
        <Cota />
      </Match>
      <Match when={props.capitulo === "certificado"}>
        <Certificado />
      </Match>
    </Switch>
  );
}
