/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import {
  medirCorte,
  medirCrecimiento,
  pasosCorte,
  pasosCrecimiento,
  type Desorden,
  type FilaCorte,
  type FilaCrecimiento,
  type PasoMedida,
} from "@lib/study/escenas/insercion";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida } from "./alg-grafica";
import type { crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "crecimiento" | "corte";

type Fila = FilaCrecimiento | FilaCorte;

const DESORDENES: { id: Desorden; nombre: string }[] = [
  { id: "pocos", nombre: "1 de cada 100 fuera de sitio" },
  { id: 32, nombre: "A menos de 32 casillas" },
  { id: "azar", nombre: "Al azar" },
];

const ENTRADAS: { id: "azar" | "casi"; nombre: string }[] = [
  { id: "azar", nombre: "Al azar" },
  { id: "casi", nombre: "Casi ordenado" },
];

const CODIGO_CRECE = [
  "para cada n de 100 a 1 000 000:",
  "    a ← entrada de n valores",
  "    contar comparaciones de insercion(a)",
  "    contar comparaciones de merge_sort(a)",
];

const CODIGO_CORTE = [
  "función ordenar(a, lo, hi):",
  "    si hi − lo ≤ corte:",
  "        insercion(a, lo, hi)",
  "        devolver",
  "    mid ← (lo + hi) / 2",
  "    ordenar(a, lo, mid)",
  "    ordenar(a, mid, hi)",
  "    mezclar(a, lo, mid, hi)",
];

const cifra = (v: number) => v.toLocaleString("es");

export default function EscenaMedida(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const crece = props.capitulo === "crecimiento";
  const [desorden, setDesorden] = createSignal<Desorden>("pocos");
  const [entrada, setEntrada] = createSignal<"azar" | "casi">("azar");
  const pasosDe = (): PasoMedida<Fila>[] =>
    crece
      ? pasosCrecimiento(medirCrecimiento(desorden()), desorden())
      : pasosCorte(medirCorte(entrada()));
  const r = usarPasos<PasoMedida<Fila>>(() => raiz, pasosDe);
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const paso = r.paso;
  const hasta = createMemo(() =>
    r.espera() ? paso().hasta - 1 : paso().hasta,
  );
  const visibles = () => paso().filas.slice(0, hasta());

  const medida = createMemo<Medida>(() => {
    const filas = paso().filas;
    if (crece) {
      const f = filas as readonly FilaCrecimiento[];
      return {
        forma: "linea",
        marcas: f.map((x) => cifra(x.n)),
        ejeX: "n, valores",
        ejeY: "Comparaciones",
        log: true,
        hasta: hasta(),
        series: [
          {
            nombre: "Inserción",
            valores: f.map((x) => x.insercion),
            tono: "heroe",
          },
          {
            nombre: "Merge sort",
            valores: f.map((x) => x.mezcla),
            tono: "base",
          },
        ],
      };
    }
    const f = filas as readonly FilaCorte[];
    return {
      forma: "barras",
      marcas: f.map((x) => x.corte),
      ejeX: "Tamaño del trozo que ordena la inserción",
      ejeY: "Operaciones",
      hasta: hasta(),
      series: [
        {
          nombre: "Operaciones",
          valores: f.map((x) => x.operaciones),
          tono: "heroe",
        },
      ],
    };
  });

  let pintada = "";
  createEffect(
    () => ({
      g: grafica(),
      m: medida(),
      clave: crece ? String(desorden()) : entrada(),
    }),
    ({ g, m, clave }) => {
      if (!g) return;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
    },
  );

  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });

  const elegir = (d: Desorden) => {
    setDesorden(d);
    flush();
    r.cargar(pasosDe());
  };
  const elegirEntrada = (e: "azar" | "casi") => {
    setEntrada(e);
    flush();
    r.cargar(pasosDe());
  };

  const veces = () => {
    if (!crece) return undefined;
    const f = (visibles() as readonly FilaCrecimiento[]).at(-1);
    if (!f || f.insercion === null) return undefined;
    return f.mezcla / f.insercion;
  };
  const mejor = () => {
    if (crece) return undefined;
    const f = visibles() as readonly FilaCorte[];
    return f.reduce<FilaCorte | undefined>(
      (x, y) => (!x || y.operaciones < x.operaciones ? y : x),
      undefined,
    );
  };
  const lineas = () =>
    (crece ? CODIGO_CRECE : CODIGO_CORTE).map((texto, k) => ({
      texto,
      activa: !r.espera() && (crece ? k >= 2 : k === 2),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Entrada medida"
        class="flex flex-wrap gap-2"
      >
        <Show
          when={crece}
          fallback={
            <For each={ENTRADAS}>
              {(e) => (
                <button
                  type="button"
                  aria-pressed={entrada() === e.id ? "true" : "false"}
                  class={entrada() === e.id ? PRINCIPAL : BOTON}
                  onClick={() => elegirEntrada(e.id)}
                >
                  {e.nombre}
                </button>
              )}
            </For>
          }
        >
          <For each={DESORDENES}>
            {(d) => (
              <button
                type="button"
                aria-pressed={desorden() === d.id ? "true" : "false"}
                class={desorden() === d.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(d.id)}
              >
                {d.nombre}
              </button>
            )}
          </For>
        </Show>
      </div>

      <div
        ref={lienzo}
        role="img"
        aria-label={
          crece
            ? "Comparaciones de la inserción y de merge sort según n. Los datos están en la tabla de abajo."
            : "Operaciones según el tamaño del trozo. Los datos están en la tabla de abajo."
        }
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />

      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={crece}
          fallback={
            <Dato
              nombre="Mejor hasta ahora"
              valor={mejor() ? `Trozos de ${mejor()!.corte}` : "—"}
              activa
            />
          }
        >
          <Dato
            nombre="Merge sort contra inserción"
            valor={
              veces() === undefined
                ? "—"
                : `${veces()!.toLocaleString("es", { maximumFractionDigits: 1 })} veces`
            }
            activa
          />
        </Show>
      </div>

      <table class="w-full border-collapse font-mono text-[13px]">
        <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
          {crece
            ? "Comparaciones contadas"
            : "Comparaciones más escrituras, con 4096 valores"}
        </caption>
        <thead>
          <tr class="text-left text-muted-foreground">
            <th scope="col" class="py-1 pr-2 font-normal">
              {crece ? "n" : "Trozo"}
            </th>
            <Show
              when={crece}
              fallback={
                <th scope="col" class="py-1 text-right font-normal">
                  Operaciones
                </th>
              }
            >
              <th scope="col" class="py-1 pr-2 text-right font-normal">
                Inserción
              </th>
              <th scope="col" class="py-1 text-right font-normal">
                Merge sort
              </th>
            </Show>
          </tr>
        </thead>
        <tbody>
          <For each={visibles()}>
            {(f) => (
              <tr class="border-t border-border">
                <Show
                  when={"n" in f ? f : undefined}
                  keyed
                  fallback={
                    <>
                      <td class="py-1 pr-2">{(f as FilaCorte).corte}</td>
                      <td class="py-1 text-right">
                        {cifra((f as FilaCorte).operaciones)}
                      </td>
                    </>
                  }
                >
                  {(x) => (
                    <>
                      <td class="py-1 pr-2">{cifra(x.n)}</td>
                      <td class="py-1 pr-2 text-right">
                        {x.insercion === null
                          ? "sin medir"
                          : cifra(x.insercion)}
                      </td>
                      <td class="py-1 text-right">{cifra(x.mezcla)}</td>
                    </>
                  )}
                </Show>
              </tr>
            )}
          </For>
        </tbody>
      </table>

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
