/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import type { PasoS } from "@lib/study/escenas/sucintas-foto";
import {
  INICIAL,
  LARGO_LIBRE,
  apertura,
  cambiar,
  pedirRank,
  pedirSelect,
} from "@lib/study/escenas/sucintas-libre";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Tira } from "./rank-tira";
import { usarAngosto } from "./segmento-tablero";

const RETOS = [
  { id: "seis", texto: "Cambia bits hasta que rank(8) dé 6." },
  { id: "super", texto: "Pide un select que caiga en el superbloque 2." },
  {
    id: "muchas",
    texto: "Cambia un solo bit que obligue a rehacer 3 cuentas.",
  },
  { id: "nada", texto: "Pide un select que no exista." },
  {
    id: "mal",
    texto: "Activa el error y encuentra una i donde rank salga mal.",
  },
] as const;

const CAMPO =
  "min-h-11 w-20 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const bits = [...INICIAL];
  const [i, setI] = createSignal(13);
  const [j, setJ] = createSignal(4);
  const [sinMascara, setSinMascara] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const r = usarRecorrido<PasoS>({
    raiz: () => raiz,
    inicial: () => [
      apertura(
        bits,
        "La tira es tuya. Toca un bit para cambiarlo y pide rank o select.",
      ),
    ],
    libre: true,
    tiempo: 1100,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const foto = () => r.paso().tira ?? apertura(bits, "").tira!;
  const tocar = (p: number) => {
    const h = cambiar(bits, p);
    if (h.cuentas >= 3) lograr("muchas");
    r.agregar([h.paso]);
  };
  const rank = () => {
    const v = Math.min(LARGO_LIBRE, Math.max(0, i()));
    const h = pedirRank(bits, v, sinMascara());
    if (v === 8 && h.bien === 6) lograr("seis");
    if (h.valor !== h.bien) lograr("mal");
    r.agregar(h.pasos);
  };
  const select = () => {
    const h = pedirSelect(bits, Math.max(0, j()));
    if (h.posicion === undefined) lograr("nada");
    if (h.superbloque === 2) lograr("super");
    r.agregar(h.pasos);
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Tira foto={foto} angosto={angosto} tocable={() => true} tocar={tocar} />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <div class="flex flex-wrap items-end gap-x-5 gap-y-3">
          <form
            class="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              rank();
            }}
          >
            <label class="flex flex-col gap-1 type-caption">
              Posición i
              <input
                type="number"
                class={CAMPO}
                min="0"
                max={LARGO_LIBRE}
                value={i()}
                onInput={(e) => setI(Number(e.currentTarget.value))}
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              rank(i)
            </button>
          </form>
          <form
            class="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              select();
            }}
          >
            <label class="flex flex-col gap-1 type-caption">
              Número j
              <input
                type="number"
                class={CAMPO}
                min="0"
                max={LARGO_LIBRE}
                value={j()}
                onInput={(e) => setJ(Number(e.currentTarget.value))}
              />
            </label>
            <button type="submit" class={BOTON}>
              select(j)
            </button>
          </form>
        </div>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={sinMascara()}
            onChange={(e) => setSinMascara(e.currentTarget.checked)}
          />
          Error: contar la palabra entera, sin máscara
        </label>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
