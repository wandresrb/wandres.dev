/** @jsxImportSource solid-js */
import {
  For,
  Match,
  Show,
  Switch,
  batch,
  createMemo,
  createSignal,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  EMPIEZA_ANTES,
  MAS_CORTA,
  N_MAX_MEDIDA,
  PEDIDOS,
  REGLAS_SALA,
  chocan,
  leerPedidos,
  medirSala,
  nombres,
  optimos,
  pasosCostoSala,
  textoPedidos,
  trazarFin,
  trazarRegla,
  trazarResto,
  type Pedido,
  type PasoSala,
  type ReglaSala,
} from "@lib/study/escenas/voraces";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
} from "./alg-pasos";
import type { Medida } from "./alg-grafica";
import { LienzoMedida } from "./costo-comun";
import { Selector } from "./rec-partes";
import { CLASE_RAIZ, LineaTiempo, NOTA } from "./voraces-partes";

export type Capitulo =
  "mano" | "reglas" | "empieza" | "corta" | "termina" | "resto" | "costo";

type Recorrible = Exclude<Capitulo, "mano" | "costo">;

type Linea = { texto: string; claves?: readonly string[] };

const CODIGO_MANO: Linea[] = [
  { texto: "función aceptar(p):" },
  { texto: "    si p choca con algo de la sala:", claves: ["choca"] },
  { texto: "        quitar primero lo que estorba", claves: ["choca"] },
  { texto: "    si no:", claves: ["mete"] },
  { texto: "        agregar p a la sala", claves: ["mete"] },
];

const CODIGO_REGLA: Linea[] = [
  { texto: "función voraz(pedidos, regla):" },
  { texto: "    ordenar pedidos según la regla", claves: ["ordena"] },
  { texto: "    sala ← lista vacía", claves: ["inicio"] },
  { texto: "    mientras queden pedidos:" },
  { texto: "        p ← el primero que queda", claves: ["elige"] },
  { texto: "        agregar p a sala", claves: ["elige"] },
  { texto: "        descartar los que chocan con p", claves: ["descarta"] },
  { texto: "    devolver sala", claves: ["fin"] },
];

const CODIGO_FIN: Linea[] = [
  { texto: "función elegir_reservas(pedidos):" },
  {
    texto: "    ordenar pedidos por fin, de menor a mayor",
    claves: ["ordena"],
  },
  { texto: "    libre ← −∞", claves: ["libre"] },
  { texto: "    elegidos ← lista vacía", claves: ["libre"] },
  { texto: "    para cada p en pedidos:", claves: ["mira"] },
  { texto: "        si p.inicio ≥ libre:", claves: ["mira", "rechaza"] },
  { texto: "            agregar p a elegidos", claves: ["acepta"] },
  { texto: "            libre ← p.fin", claves: ["acepta"] },
  { texto: "    devolver elegidos", claves: ["fin"] },
];

const CODIGO_RESTO: Linea[] = [
  { texto: "función resolver(pedidos):" },
  { texto: "    si no hay pedidos: devolver lista vacía", claves: ["fin"] },
  { texto: "    a ← el que termina antes", claves: ["elige"] },
  { texto: "    resto ← los que empiezan cuando a termina", claves: ["resto"] },
  { texto: "    devolver a + resolver(resto)", claves: ["resto"] },
];

const CODIGO_COSTO = [
  "para cada n:",
  "    pedidos ← n pedidos al azar",
  "    contar comparaciones de elegir_reservas(pedidos)",
  "    contar comparaciones de probar todos los subconjuntos",
];

const ETIQUETA_CAMPO = "Pedidos: inicio-fin, separados por comas";

const CONFIG: Record<
  Recorrible,
  {
    inicial: readonly Pedido[];
    codigo: Linea[];
    regla?: ReglaSala;
    preguntar?: boolean;
    ejemplos: { nombre: string; texto: string }[];
  }
> = {
  reglas: {
    inicial: PEDIDOS,
    codigo: CODIGO_REGLA,
    regla: "inicio",
    ejemplos: [
      { nombre: "Cuatro pedidos", texto: "0-3, 2-5, 4-7, 6-9" },
      { nombre: "Una larga y dos cortas", texto: "0-9, 1-3, 5-7" },
    ],
  },
  empieza: {
    inicial: EMPIEZA_ANTES,
    codigo: CODIGO_REGLA,
    regla: "inicio",
    preguntar: true,
    ejemplos: [
      { nombre: "0-10, 1-2, 3-4", texto: textoPedidos(EMPIEZA_ANTES) },
      { nombre: "Otro trío", texto: "0-6, 1-3, 4-5" },
    ],
  },
  corta: {
    inicial: MAS_CORTA,
    codigo: CODIGO_REGLA,
    regla: "corta",
    preguntar: true,
    ejemplos: [
      { nombre: "0-4, 3-5, 4-8", texto: textoPedidos(MAS_CORTA) },
      { nombre: "Otro trío", texto: "1-6, 5-8, 7-12" },
    ],
  },
  termina: {
    inicial: PEDIDOS,
    codigo: CODIGO_FIN,
    ejemplos: [
      { nombre: "Uno detrás de otro", texto: "1-3, 3-5, 5-7" },
      { nombre: "Todos a la vez", texto: "2-6, 3-5, 4-8" },
    ],
  },
  resto: {
    inicial: PEDIDOS,
    codigo: CODIGO_RESTO,
    ejemplos: [{ nombre: "Cinco pedidos", texto: "0-3, 2-5, 4-7, 6-9, 8-11" }],
  },
};

function trazarDe(c: Recorrible, p: readonly Pedido[], regla: ReglaSala) {
  if (c === "termina") return trazarFin(p);
  if (c === "resto") return trazarResto(p);
  return trazarRegla(p, regla, CONFIG[c].preguntar);
}

const descripcion = (p: PasoSala) =>
  `Línea de horas. En la sala: ${nombres(p.sala)}. Descartados: ${nombres(p.fuera)}.${p.libre === undefined || p.libre === -Infinity ? "" : ` La sala queda libre a las ${p.libre}.`}`;

function Recorrido(props: { capitulo: Recorrible }) {
  let raiz: HTMLDivElement | undefined;
  const config = CONFIG[props.capitulo];
  const [pedidos, setPedidos] = createSignal(config.inicial);
  const [regla, setRegla] = createSignal<ReglaSala>(config.regla ?? "fin");
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoSala>(
    () => raiz,
    () => trazarDe(props.capitulo, pedidos(), regla()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const quedan = () =>
    pedidos().length - paso().sala.length - paso().fuera.length;
  const cuenta = () => {
    const c = paso().cuenta;
    return c ? `1 + ${c.resto} = ${c.antes}` : "·";
  };
  const termina = props.capitulo === "termina";
  const resto = props.capitulo === "resto";

  const enviar = (texto: string) => {
    const l = leerPedidos(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setPedidos(l.pedidos);
      r.cargar(trazarDe(props.capitulo, l.pedidos, regla()));
    });
  };
  const elegirRegla = (nueva: ReglaSala) =>
    batch(() => {
      setRegla(nueva);
      r.cargar(trazarDe(props.capitulo, pedidos(), nueva));
    });
  const lineas = () =>
    config.codigo.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.claves?.includes(paso().linea) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="En la sala"
          valor={String(paso().sala.length)}
          activa={paso().linea === "elige" || paso().linea === "acepta"}
        />
        <Dato nombre="Sin decidir" valor={String(quedan())} />
        <Show when={termina}>
          <Dato
            nombre="libre"
            valor={
              paso().libre === -Infinity ? "−∞" : String(paso().libre ?? "·")
            }
          />
        </Show>
        <Show when={resto}>
          <Dato
            nombre="1 + óptimo de lo que queda"
            valor={cuenta()}
            activa={paso().linea === "resto"}
          />
        </Show>
        <Show when={paso().referencia}>
          {(m) => (
            <Dato nombre="Lo mejor posible" valor={String(m().length)} activa />
          )}
        </Show>
      </div>

      <LineaTiempo
        pedidos={pedidos}
        orden={() => paso().orden}
        sala={() => paso().sala}
        fuera={() => paso().fuera}
        foco={() => paso().foco}
        choque={() => paso().choque}
        libre={() => paso().libre}
        corte={() => paso().corte}
        referencia={() => paso().referencia}
        conReferencia={!termina && !resto}
        lienzo={lienzo}
        etiqueta={() => descripcion(paso())}
      />

      <p class={NOTA}>
        El largo de cada barra es lo que dura el pedido. Las barras tachadas ya
        están descartadas.
      </p>

      <Show when={config.regla}>
        <Selector
          etiqueta="La regla"
          opciones={(Object.keys(REGLAS_SALA) as ReglaSala[]).map((id) => ({
            id,
            nombre: REGLAS_SALA[id].boton,
          }))}
          valor={regla}
          alElegir={elegirRegla}
        />
      </Show>

      <CampoDatos
        etiqueta={ETIQUETA_CAMPO}
        inicial={textoPedidos(config.inicial)}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={config.ejemplos}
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

function Mano() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const [pedidos, setPedidos] = createSignal<readonly Pedido[]>(PEDIDOS);
  const [sala, setSala] = createSignal<readonly string[]>([]);
  const [mal, setMal] = createSignal<string>();
  const [choque, setChoque] = createSignal<readonly [number, number]>();
  const [marca, setMarca] = createSignal(0);
  const [linea, setLinea] = createSignal("");
  const [relato, setRelato] = createSignal(
    "Toca un pedido para meterlo en la sala, y otra vez para sacarlo. Acepta todos los que puedas.",
  );
  const [error, setError] = createSignal("");
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const ids = createMemo(() => pedidos().map((p) => p.id));
  const o = createMemo(() => optimos(pedidos()));
  const de = (id: string) => pedidos().find((p) => p.id === id)!;

  const alternar = (id: string) => {
    setMal(undefined);
    setChoque(undefined);
    if (sala().includes(id)) {
      setSala(sala().filter((x) => x !== id));
      setLinea("");
      setRelato(`${id} sale. La sala tiene ${sala().length}.`);
      return;
    }
    const p = de(id);
    const estorba = sala().find((x) => chocan(de(x), p));
    if (estorba) {
      const q = de(estorba);
      setMal(id);
      setChoque([Math.max(p.inicio, q.inicio), Math.min(p.fin, q.fin)]);
      setLinea("choca");
      setRelato(
        `${id} va de ${p.inicio} a ${p.fin} y choca con ${estorba}, de ${q.inicio} a ${q.fin}. Saca ${estorba} primero, o deja ${id} fuera.`,
      );
      return;
    }
    const nueva = [...sala(), id];
    setSala(nueva);
    setMarca(Math.max(marca(), nueva.length));
    setLinea("mete");
    setRelato(
      nueva.length === o().tamano
        ? `${nueva.length} reservas: ${nombres(nueva)}. Ningún subconjunto de los ${o().revisados} tiene ${o().tamano + 1}.`
        : `${nueva.length} en la sala. ¿Caben más?`,
    );
  };
  const enviar = (texto: string) => {
    const l = leerPedidos(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setPedidos(l.pedidos);
      setSala([]);
      setMal(undefined);
      setChoque(undefined);
      setMarca(0);
      setLinea("");
      setRelato("Sala vacía. Acepta todos los que puedas.");
    });
  };
  const lineas = () =>
    CODIGO_MANO.map((l) => ({
      texto: l.texto,
      activa: l.claves?.includes(linea()) ?? false,
    }));

  return (
    <div ref={raiz} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="En la sala" valor={String(sala().length)} />
        <Dato
          nombre="Tu mejor marca"
          valor={String(marca())}
          activa={marca() === o().tamano}
        />
      </div>

      <LineaTiempo
        pedidos={pedidos}
        orden={ids}
        sala={sala}
        fuera={() => []}
        mal={mal}
        choque={choque}
        alPulsar={alternar}
        lienzo={lienzo}
        etiqueta={() => `Línea de horas. En la sala: ${nombres(sala())}.`}
      />

      <div role="group" aria-label="Pedidos" class="flex flex-wrap gap-1.5">
        <For each={pedidos()}>
          {(p) => (
            <button
              type="button"
              aria-pressed={sala().includes(p.id)}
              aria-label={`Pedido ${p.id}, de ${p.inicio} a ${p.fin}`}
              class={sala().includes(p.id) ? PRINCIPAL : BOTON}
              onClick={() => alternar(p.id)}
            >
              {p.id}
            </button>
          )}
        </For>
      </div>

      <p class={NOTA}>
        Cada barra va de la hora de inicio a la de fin. Una reserva puede
        empezar justo cuando otra termina.
      </p>

      <CampoDatos
        etiqueta={ETIQUETA_CAMPO}
        inicial={textoPedidos(PEDIDOS)}
        accion="Empezar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Cuatro pedidos", texto: "0-3, 2-5, 4-7, 6-9" },
          { nombre: "Una larga y dos cortas", texto: "0-9, 1-3, 5-7" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{relato()}</p>
        </div>
      </Lateral>
    </div>
  );
}

function Costo() {
  let raiz: HTMLDivElement | undefined;
  const [filas, setFilas] = createSignal(medirSala(16));
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => pasosCostoSala(filas()),
  );
  const fila = () => filas()[Math.min(r.paso().hasta, filas().length) - 1]!;
  const medida = createMemo((): Medida => ({
    forma: "linea",
    marcas: filas().map((f) => f.n),
    ejeX: "pedidos",
    ejeY: "comparaciones",
    log: true,
    compacto: true,
    hasta: r.paso().hasta,
    series: [
      {
        nombre: "Probar todo",
        valores: filas().map((f) => f.todos),
        tono: "base",
      },
      {
        nombre: "La regla",
        valores: filas().map((f) => f.regla),
        tono: "heroe",
      },
      {
        nombre: "Ya ordenados",
        valores: filas().map((f) => f.ordenados),
        tono: "referencia",
      },
    ],
  }));
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 4,
      max: N_MAX_MEDIDA,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    const nuevas = medirSala(l.valores[0]!);
    batch(() => {
      setFilas(nuevas);
      r.cargar(pasosCostoSala(nuevas));
    });
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Pedidos" valor={String(fila().n)} />
        <Dato nombre="La regla" valor={String(fila().regla)} activa />
        <Dato nombre="Probar todo" valor={String(fila().todos)} />
      </div>

      <LienzoMedida
        medida={medida}
        clave={() => String(filas().length)}
        etiqueta={() =>
          `Comparaciones medidas en escala logarítmica. Con ${fila().n} pedidos, la regla hace ${fila().regla} y probar todo, ${fila().todos}.`
        }
      />

      <p class={NOTA}>
        Medido aquí mismo con pedidos al azar. Cada marca del eje vertical
        multiplica la anterior.
      </p>

      <CampoDatos
        etiqueta="Hasta cuántos pedidos"
        inicial="16"
        accion="Medir"
        error={error}
        alEnviar={enviar}
        modo="numeric"
      />

      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO_COSTO.map((texto) => ({ texto }))}
      >
        <Relato
          paso={r.paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaSala(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Recorrido capitulo={c as Recorrible} />}>
      <Match when={c === "mano"}>
        <Mano />
      </Match>
      <Match when={c === "costo"}>
        <Costo />
      </Match>
    </Switch>
  );
}
