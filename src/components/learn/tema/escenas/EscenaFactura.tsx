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
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  medirEleccion,
  pasoDeEleccion,
  trazarAtaque,
  trazarBucles,
  trazarElegir,
  trazarPorClave,
  trazarRehash,
  type EntradaBucles,
  type PasoFactura,
} from "@lib/study/escenas/hash-aplicado";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "bucles" | "elegir" | "rehash" | "por-clave" | "ataque";

const ENTRADAS: { id: EntradaBucles; nombre: string }[] = [
  { id: "todos", nombre: "Todos distintos" },
  { id: "miles", nombre: "500 distintos" },
  { id: "pocos", nombre: "10 distintos" },
];

const CODIGO: Record<Capitulo, readonly string[]> = {
  bucles: [
    "para cada n de 125 a 8000:",
    "    a ← n lecturas",
    "    contar comparaciones de contar_lento(a)",
    "    contar consultas de contar(a)",
  ],
  elegir: [
    "# con tabla",
    "contar(a)                     # n consultas",
    "si la salida pide orden:",
    "    ordenar las claves",
    "",
    "# ordenando",
    "ordenar a                     # n log n comparaciones",
    "agrupar los iguales           # n − 1 comparaciones",
  ],
  rehash: [
    "función poner(t, clave):",
    "    si (t.n + 1) / t.m > 0,75:",
    "        crecer(t)             # reinserta t.n claves",
    "    escribir clave            # una escritura",
  ],
  "por-clave": [
    "escrituras ← n + suma de cada rehash",
    "último rehash < n",
    "suma de todos < 2 × último",
    "escrituras < 3 × n",
  ],
  ataque: [
    "función insertar(t, clave):",
    "    c ← hash(clave) mod t.m",
    "    para cada par en t.cubetas[c]:",
    "        si par.clave = clave:  # una comparación",
    "            devolver",
    "    agregar clave a t.cubetas[c]",
  ],
};

const ETIQUETA: Record<Capitulo, string> = {
  bucles:
    "Comparaciones de la lista y consultas de la tabla, según n. Los números están en los datos de abajo.",
  elegir:
    "Operaciones de la tabla y de ordenar, en barras. Los totales están en los datos de abajo.",
  rehash:
    "Reinserciones de cada rehash y su suma, en barras. Los números están en los datos de abajo.",
  "por-clave":
    "Escrituras por clave según n, en barras casi iguales. Los números están en los datos de abajo.",
  ataque:
    "Comparaciones con las claves del atacante y con claves comunes, según n. Los números están en los datos de abajo.",
};

function inicial(c: Capitulo): PasoFactura[] {
  if (c === "bucles") return trazarBucles("todos");
  if (c === "elegir") return trazarElegir();
  if (c === "rehash") return trazarRehash(1000);
  if (c === "por-clave") return trazarPorClave();
  return trazarAtaque(false);
}

export default function EscenaFactura(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const c = props.capitulo;
  const r = usarPasos<PasoFactura>(
    () => raiz,
    () => inicial(c),
  );
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const [error, setError] = createSignal("");
  const [entrada, setEntrada] = createSignal<EntradaBucles>("todos");
  const [marcado, setMarcado] = createSignal(false);
  let lecturas: readonly [number, number] = [200_000, 500];
  let claves = 1000;
  const paso = r.paso;

  const medida = createMemo<Medida>(() => ({
    forma: paso().forma,
    marcas: paso().marcas,
    ejeX: paso().ejeX,
    ejeY: paso().ejeY,
    series: paso().series,
    hasta: paso().hasta,
    compacto: true,
    ...(paso().log ? { log: true } : {}),
  }));
  let pintada = "";
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: paso().clave }),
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

  const elegir = (e: EntradaBucles) => {
    setEntrada(e);
    r.cargar(trazarBucles(e));
  };
  const correrEleccion = () =>
    r.cargar([
      pasoDeEleccion(medirEleccion(lecturas[0], lecturas[1], marcado())),
    ]);
  const enviarEleccion = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 200_000,
      largoMin: 2,
      largoMax: 2,
    });
    if (!l.ok)
      return setError(
        "Escribe dos enteros: lecturas y distintos, hasta 200000.",
      );
    const [n, d] = l.valores as [number, number];
    if (d > n) return setError("No puede haber más distintos que lecturas.");
    setError("");
    lecturas = [n, d];
    correrEleccion();
  };
  const enviarClaves = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 2_000_000,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok)
      return setError("Escribe un solo entero, sin espacios, hasta 2000000.");
    setError("");
    claves = l.valores[0]!;
    r.cargar(trazarRehash(claves, marcado()));
  };
  const alternar = (v: boolean) => {
    setMarcado(v);
    flush();
    if (c === "elegir") correrEleccion();
    else if (c === "rehash") r.cargar(trazarRehash(claves, v));
    else r.cargar(trazarAtaque(v));
  };

  const casilla = () =>
    ({
      elegir: "Salida de menor a mayor",
      rehash: "Reservar la capacidad desde el inicio",
      ataque: "Hash con semilla aleatoria",
    })[c as "elegir" | "rehash" | "ataque"];
  const lineas = () =>
    CODIGO[c].map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().lineas.includes(k),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "bucles"}>
        <div
          role="group"
          aria-label="Lecturas medidas"
          class="flex flex-wrap gap-2"
        >
          <For each={ENTRADAS}>
            {(e) => (
              <button
                type="button"
                aria-pressed={entrada() === e.id ? "true" : "false"}
                class={entrada() === e.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(e.id)}
              >
                {e.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div
        ref={lienzo}
        role="img"
        aria-label={ETIQUETA[c]}
        class="h-[clamp(15rem,36dvh,24rem)] w-full"
      />

      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <Show when={casilla()}>
        <label class="flex min-h-11 items-center gap-2 type-caption">
          <input
            type="checkbox"
            checked={marcado()}
            onChange={(e) => alternar(e.currentTarget.checked)}
          />
          {casilla()}
        </label>
      </Show>

      <Show when={c === "elegir"}>
        <CampoDatos
          etiqueta="Lecturas, distintos"
          inicial="200000, 500"
          accion="Medir"
          error={error}
          alEnviar={enviarEleccion}
          ejemplos={[
            { nombre: "Casi todos distintos", texto: "3000, 2990" },
            { nombre: "Muchos repetidos", texto: "100000, 20" },
          ]}
        />
      </Show>
      <Show when={c === "rehash"}>
        <CampoDatos
          etiqueta="Claves distintas"
          inicial="1000"
          accion="Contar"
          error={error}
          alEnviar={enviarClaves}
          ejemplos={[
            { nombre: "2000", texto: "2000" },
            { nombre: "Un millón", texto: "1000000" },
          ]}
        />
      </Show>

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
