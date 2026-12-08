/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  NOMBRE,
  NOMBRE_LARGO,
  ejecutar,
  ganadora,
  type Op,
  type Perfil,
  type Resultado,
} from "@lib/study/escenas/elegir-la-estructura";
import {
  COMPARAR,
  OPCIONES_ESTRUCTURA,
  VACIO,
  lineas,
  type PasoP,
} from "@lib/study/escenas/elegir-la-estructura-guiones";
import {
  LISTO,
  PASOS_DE,
  RETOS,
  aEscala,
  guionFrase,
  retosLogrados,
  type PasoFrase,
} from "@lib/study/escenas/elegir-la-estructura-guiones-decidir";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Cinta, Consola, Ranking, Escenario } from "./perfil-piezas";
import { usarAngosto } from "./segmento-tablero";

const CERO: Perfil = { ...VACIO, n: 100 };

function usarFaders(inicial: Perfil) {
  const [perfil, setPerfil] = createSignal<Perfil>(inicial);
  const cambiar = (id: Op | "n", valor: number) =>
    setPerfil({ ...perfil(), [id]: valor });
  return { perfil, cambiar };
}

export function EscenaFrase() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoFrase>({
    raiz: () => raiz,
    inicial: guionFrase,
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const { perfil, cambiar } = usarFaders({ ...VACIO, n: 1000 });
  createEffect(
    () => {
      const pide = r.paso().pide;
      if (!pide || !r.espera()) return false;
      return Object.entries(pide).every(
        ([id, v]) => perfil()[id as keyof Perfil] === v,
      );
    },
    (ok) => {
      if (ok) r.responder(LISTO);
    },
  );
  const visto = createMemo<PasoP>(() => {
    const p = r.paso();
    const ocultar = r.espera()?.opciones && p.corrida;
    return {
      ...p,
      perfil: undefined,
      corrida: ocultar ? undefined : p.corrida,
    };
  });
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Consola
        perfil={perfil()}
        foco={r.espera() ? r.paso().foco : undefined}
        pasos={PASOS_DE}
        cambiar={cambiar}
        rotulo="Tu perfil, por segundo"
      />
      <Escenario paso={visto} angosto={angosto} />
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

interface PasoLibre extends PasoP {
  avance?: number;
}

const INICIO: PasoLibre = {
  texto:
    "El panel es tuyo. Describe una carga, elige quién crees que gana y ejecútala.",
  codigo: lineas(COMPARAR, 0),
};

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  let tablero: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoLibre>({
    raiz: () => raiz,
    inicial: () => [INICIO],
    libre: true,
    tiempo: 700,
  });
  const angosto = usarAngosto(() => raiz);
  const { perfil, cambiar } = usarFaders(CERO);
  const [apuesta, setApuesta] = createSignal<string>();
  const [resultado, setResultado] = createSignal<Resultado>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [aciertos, setAciertos] = createSignal(0);
  const [garantia, setGarantia] = createSignal(false);

  const hayCarga = () =>
    perfil().buscar +
      perfil().insertar +
      perfil().borrar +
      perfil().minimo +
      perfil().enOrden >
    0;

  const correr = () => {
    const { perfil: p, factor } = aEscala(perfil());
    const res = ejecutar(p);
    setResultado(res);
    const gana = ganadora(res);
    const acerto = apuesta() === gana;
    const a = aciertos() + (acerto ? 1 : 0);
    setAciertos(a);
    setLogrados(
      new Set([
        ...logrados(),
        ...retosLogrados(res),
        ...(a >= 3 ? ["acertar"] : []),
      ]),
    );
    const final = `${acerto ? "Acertaste" : apuesta() ? "No era esa" : "Sin apuesta"}: gana ${NOMBRE_LARGO[gana]} con ${res.corridas[0]!.total.toLocaleString("es")} pasos.${factor > 1 ? ` Corrió ${factor} veces menor, con la misma forma.` : ""}`;
    const fraccion = (avance: number, texto: string): PasoLibre => ({
      texto,
      avance,
      codigo: lineas(COMPARAR, avance < 1 ? 4 : 5),
    });
    r.agregar([
      fraccion(0.25, "Un cuarto de la carga: las mismas operaciones en todas."),
      fraccion(0.5, "Media carga."),
      fraccion(0.75, "Tres cuartos."),
      fraccion(1, final),
    ]);
    setApuesta(undefined);
    queueMicrotask(() =>
      tablero?.scrollIntoView({
        block: "nearest",
        behavior: reducido() ? "auto" : "smooth",
      }),
    );
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Consola
        perfil={perfil()}
        pasos={PASOS_DE}
        cambiar={cambiar}
        rotulo="Tu carga"
      />
      <fieldset class="m-0 flex flex-col gap-1 border-0 p-0">
        <legend class="type-caption text-muted-foreground">
          ¿Quién hará menos pasos?
        </legend>
        <div class="flex flex-wrap gap-1.5">
          <For each={OPCIONES_ESTRUCTURA}>
            {(o) => (
              <button
                type="button"
                aria-pressed={apuesta() === o.valor ? "true" : "false"}
                class={apuesta() === o.valor ? PRINCIPAL : BOTON}
                onClick={() => setApuesta(o.valor)}
              >
                {NOMBRE[o.valor]}
              </button>
            )}
          </For>
          <button
            type="button"
            disabled={!hayCarga()}
            class={PRINCIPAL}
            onClick={correr}
          >
            Ejecutar
          </button>
        </div>
      </fieldset>
      <label class="flex min-h-11 items-center gap-2 type-body-sm">
        <input
          type="checkbox"
          checked={garantia()}
          onChange={(e) => setGarantia(e.currentTarget.checked)}
        />
        Ordenar por la peor operación suelta: la garantía
      </label>
      <div ref={tablero} class="flex scroll-mb-24 flex-col gap-4">
        <Show when={resultado()} keyed>
          {(res) => (
            <>
              <Cinta
                cinta={res.cinta}
                angosto={angosto()}
                avance={r.paso().avance ?? 1}
              />
              <Ranking
                resultado={res}
                avance={r.paso().avance ?? 1}
                criterio={garantia() ? "peor" : "total"}
              />
            </>
          )}
        </Show>
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo}>
        <Decir recorrido={r} />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}
