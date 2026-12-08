/** @jsxImportSource solid-js */
import { For, Show, batch, createMemo, createSignal } from "solid-js";
import {
  LECCION,
  POR_KILO,
  REGLAS,
  aTexto,
  leerMochila,
  marcarSelecciones,
  mascaraDe,
  nombreSeleccion,
  pesoDe,
  reconstruir,
  trazarCorto,
  trazarTodas,
  trazarVoraz,
  valorDe,
  type Entrada,
  type LimitesMochila,
  type PasoEmpaque,
  type Regla,
} from "@lib/study/escenas/mochila";
import { BOTON, DISCRETO, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
} from "./alg-pasos";
import {
  CLASE_RAIZ,
  Empaque,
  NOTA,
  Selecciones,
  colocarEstante,
  kilosDe,
} from "./mochila-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "mano" | "voraz" | "por-kilo" | "todas" | "corto";

type Linea = { texto: string; claves?: readonly string[] };

const CODIGO_MANO: Linea[] = [
  { texto: "función meter(objeto):" },
  { texto: "    si usado + objeto.peso ≤ capacidad:", claves: ["mira"] },
  { texto: "        usado ← usado + objeto.peso", claves: ["mete"] },
  { texto: "        valor ← valor + objeto.valor", claves: ["mete"] },
  { texto: "    si no:", claves: ["salta"] },
  { texto: "        no cabe: saca algo primero", claves: ["salta"] },
];

const CODIGO_VORAZ: Linea[] = [
  { texto: "función voraz(objetos, capacidad):" },
  { texto: "    ordenar objetos según la regla", claves: ["ordena"] },
  { texto: "    queda ← capacidad", claves: ["inicio"] },
  { texto: "    para cada objeto en ese orden:" },
  { texto: "        si objeto.peso ≤ queda:", claves: ["mira", "salta"] },
  { texto: "            meterlo", claves: ["mete"] },
  { texto: "            queda ← queda − objeto.peso", claves: ["mete"] },
  { texto: "    devolver lo metido", claves: ["fin", "reto", "compara"] },
];

const CODIGO_TODAS: Linea[] = [
  { texto: "función probar_todas(objetos, capacidad):" },
  { texto: "    mejor ← 0", claves: ["inicio"] },
  { texto: "    para cada selección de objetos:", claves: ["prueba"] },
  { texto: "        si su peso ≤ capacidad:", claves: ["prueba"] },
  { texto: "            mejor ← mayor(mejor, su valor)", claves: ["prueba"] },
  { texto: "    devolver mejor", claves: ["fin", "cuenta"] },
];

const CODIGO_CORTO: Linea[] = [
  { texto: "función mochila(objetos):" },
  { texto: "    v[0] ← 0", claves: ["inicio"] },
  { texto: "    para i desde 1 hasta n:", claves: ["mira"] },
  {
    texto: "        v[i] ← mayor(v[i − 1], valor de i)",
    claves: ["cambia", "queda"],
  },
  { texto: "    devolver v[n]", claves: ["fin"] },
];

const ESTANTE_TODAS = { objetosMax: 4, sumaMax: 16 };

const CONFIG: Record<
  Exclude<Capitulo, "mano">,
  {
    inicial: Entrada;
    codigo: Linea[];
    limites: LimitesMochila;
    ejemplos: { nombre: string; texto: string }[];
    regla?: Regla;
  }
> = {
  voraz: {
    inicial: LECCION,
    codigo: CODIGO_VORAZ,
    limites: {},
    regla: "valor",
    ejemplos: [
      { nombre: "Tres ligeros", texto: "9: 4 6, 3 4, 3 4, 3 4" },
      { nombre: "Aquí acierta", texto: "6: 2 9, 3 4, 4 3" },
    ],
  },
  "por-kilo": {
    inicial: POR_KILO,
    codigo: CODIGO_VORAZ,
    limites: {},
    regla: "densidad",
    ejemplos: [
      { nombre: "La mochila de 7", texto: aTexto(LECCION) },
      { nombre: "Aquí acierta", texto: "8: 4 9, 4 7, 2 1" },
    ],
  },
  todas: {
    inicial: LECCION,
    codigo: CODIGO_TODAS,
    limites: ESTANTE_TODAS,
    ejemplos: [
      { nombre: "Cuatro objetos", texto: "6: 2 3, 3 4, 4 5, 1 2" },
      { nombre: "Dos objetos", texto: "5: 3 4, 2 3" },
    ],
  },
  corto: {
    inicial: LECCION,
    codigo: CODIGO_CORTO,
    limites: {},
    ejemplos: [
      { nombre: "Caben los tres", texto: "9: 3 4, 3 5, 3 6" },
      { nombre: "Solo cabe uno", texto: "3: 3 9, 3 5" },
    ],
  },
};

const ETIQUETA_CAMPO = "Capacidad, dos puntos, y peso y valor de cada objeto";

const trazarDe = (c: Exclude<Capitulo, "mano">, e: Entrada, regla: Regla) => {
  if (c === "todas") return trazarTodas(e);
  if (c === "corto") return trazarCorto(e);
  return trazarVoraz(e, regla);
};

function Recorrido(props: { capitulo: Exclude<Capitulo, "mano"> }) {
  let raiz: HTMLDivElement | undefined;
  const config = CONFIG[props.capitulo];
  const [entrada, setEntrada] = createSignal(config.inicial);
  const [regla, setRegla] = createSignal<Regla>(config.regla ?? "valor");
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoEmpaque>(
    () => raiz,
    () => trazarDe(props.capitulo, entrada(), regla()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const lienzo = () => ancho() - 40;
  const todas = props.capitulo === "todas";
  const escala = () => kilosDe(entrada(), todas);
  const usado = () => pesoDe(entrada(), paso().dentro);
  const filas = createMemo(() => {
    const kilo = Math.min(56, (lienzo() - 24) / escala());
    return Math.max(
      ...r
        .pasos()
        .map(
          (p) =>
            colocarEstante(entrada(), p.orden, kilo, escala() * kilo).filas,
        ),
    );
  });
  const volver = (e: Entrada, nueva = regla()) =>
    r.cargar(trazarDe(props.capitulo, e, nueva));
  const enviar = (texto: string) => {
    const l = leerMochila(texto, config.limites);
    if (!l.ok) return setError(l.error);
    setError("");
    batch(() => {
      setEntrada(l.entrada);
      volver(l.entrada);
    });
  };
  const lineas = () =>
    config.codigo.map((l) => ({
      texto: l.texto,
      activa: !oculto() && (l.claves?.includes(paso().linea) ?? false),
    }));
  const mejorVisto = () => {
    const mejor = paso().probadas?.indexOf("mejor") ?? -1;
    if (mejor < 0) return "·";
    const dentro = entrada()
      .objetos.map((_, k) => k)
      .filter((k) => mejor & (1 << k));
    return String(valorDe(entrada(), dentro));
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Peso dentro" valor={`${usado()} de ${entrada().W}`} />
        <Dato
          nombre={props.capitulo === "corto" ? "v" : "Valor dentro"}
          valor={String(valorDe(entrada(), paso().dentro))}
        />
        <Show when={todas}>
          <Dato nombre="La mejor hasta ahora" valor={mejorVisto()} />
        </Show>
        <Show when={!todas && paso().referencia}>
          {(m) => (
            <Dato
              nombre="La mejor selección"
              valor={String(valorDe(entrada(), m()))}
              activa
            />
          )}
        </Show>
      </div>

      <Empaque
        e={entrada}
        orden={() => paso().orden}
        dentro={() => paso().dentro}
        lienzo={lienzo}
        escala={escala}
        filas={filas}
        focos={() => (paso().foco === undefined ? [] : [paso().foco!])}
        mal={(k) => paso().noCabe === k}
        referencia={() => paso().referencia}
        conReferencia={!todas}
        sobra={() => Boolean(paso().sobra)}
        etiqueta={() =>
          `Mochila de ${entrada().W} kilos con ${nombreSeleccion(paso().dentro).toLowerCase()}: peso ${usado()}, valor ${valorDe(entrada(), paso().dentro)}.`
        }
      />

      <Show when={paso().probadas}>{(m) => <Selecciones marcas={m} />}</Show>

      <p class={NOTA}>
        El ancho de cada pieza es su peso. El número grande es su valor.
      </p>

      <Show when={config.regla}>
        <Selector
          etiqueta="La regla"
          opciones={(Object.keys(REGLAS) as Regla[]).map((id) => ({
            id,
            nombre: REGLAS[id].boton,
          }))}
          valor={regla}
          alElegir={(v) => {
            batch(() => {
              setRegla(v);
              volver(entrada(), v);
            });
          }}
        />
      </Show>

      <CampoDatos
        etiqueta={ETIQUETA_CAMPO}
        inicial={aTexto(config.inicial)}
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
  const [entrada, setEntrada] = createSignal(LECCION);
  const [dentro, setDentro] = createSignal<readonly number[]>([]);
  const [hechas, setHechas] = createSignal<ReadonlySet<number>>(new Set([0]));
  const [linea, setLinea] = createSignal("");
  const [relato, setRelato] = createSignal(
    "Toca un objeto para meterlo en la mochila, y otra vez para sacarlo. Busca el mayor valor que quepa.",
  );
  const [error, setError] = createSignal("");
  const [rechazado, setRechazado] = createSignal<number>();
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const orden = createMemo(() => entrada().objetos.map((_, k) => k));
  const peso = () => pesoDe(entrada(), dentro());
  const valor = () => valorDe(entrada(), dentro());
  const tope = createMemo(() => valorDe(entrada(), reconstruir(entrada())));
  const marcas = () => marcarSelecciones(entrada(), hechas());
  const quedan = () => entrada().W - peso();
  const filas = createMemo(() => {
    const kilo = Math.min(56, (lienzo() - 24) / kilosDe(entrada()));
    return colocarEstante(entrada(), orden(), kilo, kilosDe(entrada()) * kilo)
      .filas;
  });

  const alternar = (k: number) => {
    const o = entrada().objetos[k]!;
    setRechazado(undefined);
    if (dentro().includes(k)) {
      const resto = dentro().filter((x) => x !== k);
      setDentro(resto);
      setHechas(new Set([...hechas(), mascaraDe(resto)]));
      setLinea("mira");
      setRelato(
        `El objeto ${k + 1} sale. Quedan ${quedan()} kilos y valor ${valor()}.`,
      );
      return;
    }
    if (o.peso > quedan()) {
      setRechazado(k);
      setLinea("salta");
      setRelato(
        `El objeto ${k + 1} pesa ${o.peso} y quedan ${quedan()}. No cabe entero, y aquí no se parte: saca algo primero.`,
      );
      return;
    }
    const nueva = [...dentro(), k];
    setDentro(nueva);
    setHechas(new Set([...hechas(), mascaraDe(nueva)]));
    setLinea("mete");
    setRelato(
      valor() === tope()
        ? `Valor ${valor()} con ${peso()} kilos. Ninguna selección que quepa vale más.`
        : `Valor ${valor()} con ${peso()} kilos. Quedan ${quedan()}. ¿Se puede más?`,
    );
  };
  const reiniciar = (e = entrada()) =>
    batch(() => {
      setEntrada(e);
      setDentro([]);
      setHechas(new Set([0]));
      setLinea("");
      setRechazado(undefined);
      setRelato("Mochila vacía. Prueba otra combinación.");
    });
  const enviar = (texto: string) => {
    const l = leerMochila(texto, { objetosMax: 4 });
    if (!l.ok) return setError(l.error);
    setError("");
    reiniciar(l.entrada);
  };
  const lineas = () =>
    CODIGO_MANO.map((l) => ({
      texto: l.texto,
      activa: l.claves?.includes(linea()) ?? false,
    }));

  return (
    <div ref={raiz} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Peso dentro" valor={`${peso()} de ${entrada().W}`} />
        <Dato
          nombre="Valor dentro"
          valor={String(valor())}
          activa={valor() === tope() && dentro().length > 0}
        />
      </div>

      <Empaque
        e={entrada}
        orden={orden}
        dentro={dentro}
        lienzo={lienzo}
        escala={() => kilosDe(entrada())}
        filas={filas}
        mal={(k) => rechazado() === k}
        alElegir={alternar}
        etiqueta={() =>
          `Mochila de ${entrada().W} kilos con ${nombreSeleccion(dentro()).toLowerCase()}: peso ${peso()}, valor ${valor()}.`
        }
      />

      <div role="group" aria-label="Objetos" class="flex flex-wrap gap-1.5">
        <For each={orden()}>
          {(k) => (
            <button
              type="button"
              aria-pressed={dentro().includes(k)}
              class={dentro().includes(k) ? PRINCIPAL : BOTON}
              onClick={() => alternar(k)}
            >
              Objeto {k + 1}: {entrada().objetos[k]!.peso} kg, vale{" "}
              {entrada().objetos[k]!.valor}
            </button>
          )}
        </For>
      </div>

      <Selecciones marcas={marcas} />

      <p class={NOTA}>
        El ancho de cada pieza es su peso. El número grande es su valor.
      </p>

      <CampoDatos
        etiqueta={ETIQUETA_CAMPO}
        inicial={aTexto(LECCION)}
        accion="Empezar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Cuatro objetos", texto: "6: 2 3, 3 4, 4 5, 1 2" },
          { nombre: "Tres caben justo", texto: "9: 5 9, 3 5, 3 5, 3 5" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{relato()}</p>
        </div>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() => reiniciar()}
        >
          Vaciar la mochila
        </button>
      </Lateral>
    </div>
  );
}

export default function EscenaMochila(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Show when={c === "mano" ? undefined : c} keyed fallback={<Mano />}>
      {(capitulo) => <Recorrido capitulo={capitulo} />}
    </Show>
  );
}
