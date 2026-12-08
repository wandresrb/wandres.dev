/** @jsxImportSource @solidjs/web */
import { createEffect } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { codigoDe, type PasoCas } from "@lib/study/escenas/sin-bloqueo-foto";
import {
  JUEGO_LIBRE,
  RETOS,
  logrosDe,
} from "@lib/study/escenas/sin-bloqueo-libre";
import { Interruptor, Tablero, usarPlan } from "./cas-tablero";
import { Lateral } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { usarAngosto } from "./segmento-tablero";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoCas>({
    raiz: () => raiz,
    inicial: () => [
      {
        texto:
          "Elige un programa y reparte los turnos. Nada está grabado: cada turno corre de verdad. Si te equivocas, deshaz.",
      },
    ],
    libre: true,
  });
  const plan = usarPlan(() => JUEGO_LIBRE);
  const angosto = usarAngosto(() => raiz);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  createEffect(
    () => plan.maquina(),
    (m) => {
      const modo = plan.modo();
      if (m && modo)
        setLogrados(new Set([...logrados(), ...logrosDe(modo.id, m)]));
    },
  );
  const hecho = (id: string) =>
    RETOS.filter((x) => x.modo === id).every((x) => logrados().has(x.id));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Interruptor
        rotulo={JUEGO_LIBRE.rotulo}
        opciones={JUEGO_LIBRE.modos.map((m) => ({
          id: m.id,
          etiqueta: m.etiqueta,
          hecho: hecho(m.id),
        }))}
        actual={plan.modo()?.id}
        elegir={plan.cambiar}
      />
      <Tablero foto={() => plan.foto()!} angosto={angosto} plan={plan} />
      <div class="border-t border-border pt-4">
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => codigoDe(plan.maquina()!)}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
