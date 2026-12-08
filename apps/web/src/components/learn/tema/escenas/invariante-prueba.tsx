/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { suma } from "@lib/study/escenas/invariantes";
import {
  SEMILLA_INICIAL,
  guionPrueba,
  type FalloPrueba,
  type PasoInv,
} from "@lib/study/escenas/invariantes-guiones";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";
import {
  Estaciones,
  Historia,
  Mostrador,
  PanelReglas,
  usarAngosto,
} from "./invariante-piezas";
import { CAMPO } from "./piezas-pila-cola";

const FALLOS: readonly { id: FalloPrueba; texto: string }[] = [
  { id: "largo", texto: "agregar falla desde 4 precios" },
  { id: "quitar", texto: "quitar olvida restar" },
  { id: "ninguno", texto: "Sin fallo" },
];

const CODIGO = [
  "c ← carrito vacío",
  "repetir 10.000 veces:",
  "    elegir al azar una operación",
  "    aplicar la operación a c",
  "    comprobar(c)",
  "# reducir lo que falló",
  "para cada bloque de operaciones:",
  "    si sin el bloque sigue fallando: quitarlo",
];

export function InvariantePrueba() {
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const [semilla, setSemilla] = createSignal(SEMILLA_INICIAL);
  const [fallo, setFallo] = createSignal<FalloPrueba>("largo");
  const r = usarRecorrido<PasoInv>({
    raiz: () => raiz,
    inicial: () => guionPrueba(semilla(), fallo()),
    tiempo: 1100,
  });
  const lanzar = (s: number, f: FalloPrueba) => {
    setSemilla(s);
    setFallo(f);
    r.poner(guionPrueba(s, f));
  };
  const visto = createMemo(() =>
    r.espera() ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const ids = createMemo(() => {
    const todos = new Set<number>();
    for (const p of r.pasos()) for (const x of p.foto.items) todos.add(x.id);
    return [...todos];
  });
  const tope = createMemo(() => {
    let mayor = 40;
    for (const p of r.pasos())
      mayor = Math.max(mayor, p.foto.total, suma(p.foto.items));
    return mayor;
  });
  const lineas = () => {
    const p = visto();
    return CODIGO.map((texto, k) => ({
      texto,
      activa:
        !r.espera() && (p.reduce ? k === 7 : p.op ? k >= 2 && k <= 4 : false),
    }));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-end gap-2">
        <For each={FALLOS}>
          {(f) => (
            <button
              type="button"
              aria-pressed={fallo() === f.id ? "true" : "false"}
              class={fallo() === f.id ? PRINCIPAL : BOTON}
              onClick={() => lanzar(semilla(), f.id)}
            >
              {f.texto}
            </button>
          )}
        </For>
        <label class="flex w-28 flex-col gap-1 type-caption">
          Semilla
          <input
            class={CAMPO}
            value={semilla()}
            inputmode="numeric"
            maxlength={4}
            autocomplete="off"
            onChange={(e) => {
              const n = Number.parseInt(e.currentTarget.value, 10);
              lanzar(
                Number.isFinite(n) ? Math.abs(n) : SEMILLA_INICIAL,
                fallo(),
              );
            }}
          />
        </label>
        <button
          type="button"
          class={BOTON}
          onClick={() => lanzar((semilla() * 7 + 13) % 1000, fallo())}
        >
          Otra semilla
        </button>
      </div>

      <Show when={visto().medidas.length}>
        <Estaciones lista={() => visto().medidas} />
      </Show>
      <Mostrador
        foto={() => visto().foto}
        ids={ids}
        angosto={angosto}
        tope={tope}
        foco={() => new Set(visto().foco ?? [])}
        par={() => visto().reglas.find((x) => x.id === "orden")?.par}
        conOrden={() => true}
        pasajero={() => false}
        elegible={() => false}
        tocar={() => undefined}
      />
      <PanelReglas
        panel={() => visto().panel}
        reglas={() => visto().reglas}
        soloTotal={() => false}
        afirma={() => undefined}
        tocable={() => false}
        tocar={() => undefined}
      />
      <Historia hechos={() => visto().historia} conEstado={() => true} />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => lanzar(semilla(), fallo())} />
      </Lateral>
    </div>
  );
}
