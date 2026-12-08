/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  Banco,
  OPERACIONES,
  PROGRAMAS,
  pasosDe,
  type Capitulo as C,
  type Operacion,
} from "@lib/study/escenas/cpp-objetos-y-vida";
import { BOTON } from "./comun";
import {
  AvisoFallo,
  BarrasDeVida,
  Consola,
  MapaMemoria,
  altoDe,
} from "./cpp-memoria";
import { LateralTraza, Retos, usarTraza } from "./cpp-traza";

export type Capitulo = C;

const BOTONES: { op: Operacion; texto: string }[] = [
  { op: "reservar", texto: "Reservar" },
  { op: "construir", texto: "Construir" },
  { op: "usar", texto: "Usar p" },
  { op: "atar", texto: "Atar r" },
  { op: "usar-r", texto: "Usar r" },
  { op: "destruir", texto: "Destruir" },
  { op: "liberar", texto: "Liberar" },
];

const RETOS = [
  {
    id: "ciclo",
    texto:
      "Recorre el ciclo limpio: reservar, construir, usar, destruir y liberar.",
  },
  { id: "sin-objeto", texto: "Usa la memoria antes de que haya un objeto." },
  { id: "destruido", texto: "Deja `r` colgando y úsala." },
  {
    id: "liberar-con-vida",
    texto: "Devuelve la memoria sin que corra el destructor.",
  },
  {
    id: "construir-encima",
    texto: "Construye dos veces sobre la misma memoria.",
  },
] as const;

const APERTURA =
  "La memoria es tuya. Elige una operación y mira qué deja. El simulador te dirá si la norma lo permite.";

export default function EscenaVida(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  let banco = new Banco();
  let raiz: HTMLDivElement | undefined;
  const inicial = () => {
    if (props.capitulo !== "libre") return pasosDe(props.capitulo);
    banco = new Banco();
    return [banco.inicio(APERTURA)];
  };
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [hechas, setHechas] = createSignal<readonly Operacion[]>([]);

  const operar = (op: Operacion) => {
    t.anadir([banco.operar(op)]);
    const ops = [...hechas(), op];
    setHechas(ops);
    const nuevos = new Set([...logrados(), ...banco.memoria.fallos]);
    const ciclo = ["reservar", "construir", "usar", "destruir", "liberar"];
    if (!banco.memoria.fallos.length && ciclo.every((o, k) => ops[k] === o))
      nuevos.add("ciclo");
    setLogrados(nuevos);
  };
  const reiniciar = () => {
    setHechas([]);
    t.reiniciar();
  };

  const foto = () => t.paso().foto;
  const alto = createMemo(() =>
    altoDe(
      t.pasos().map((p) => p.foto),
      t.angosto(),
    ),
  );
  const conBarras = () =>
    foto().intervalos.reloj > 0 ||
    ["intervalos", "mitades"].includes(props.capitulo) ||
    libre;
  const conConsola = () =>
    ["duraciones", "intervalos", "mitades", "pareja", "reconstruir"].includes(
      props.capitulo,
    ) || libre;

  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Memoria del programa"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <MapaMemoria foto={foto} angosto={t.angosto} altoMin={alto} />
      <AvisoFallo fallo={() => foto().fallo} />
      <Show when={conBarras()}>
        <BarrasDeVida intervalos={() => foto().intervalos} />
      </Show>
      <Show when={conConsola()}>
        <Consola lineas={() => foto().salida} />
      </Show>
      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <div class="flex flex-wrap gap-2">
            <For each={BOTONES}>
              {(b) => (
                <button
                  type="button"
                  class={BOTON}
                  title={OPERACIONES[b.op]}
                  onClick={() => operar(b.op)}
                >
                  {b.texto}
                </button>
              )}
            </For>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() =>
          props.capitulo === "libre"
            ? banco.codigo
            : PROGRAMAS[props.capitulo].codigo
        }
        alReiniciar={reiniciar}
      />
    </div>
  );
}
