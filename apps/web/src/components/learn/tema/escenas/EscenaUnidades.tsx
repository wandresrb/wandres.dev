/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  CELDAS,
  ESTADOS,
  LETRAS,
  compararAmbos,
  compararMayor,
  cotaMayorMenor,
  entradaCoherente,
  estadoDe,
  minimoPreguntas,
  sinPerder,
  tableroNuevo,
  trazarCuenta,
  trazarParejas,
  trazarTorneo,
  unidadesDe,
  type Estado,
  type PasoCuenta,
  type PasoPareja,
  type PasoTorneo,
  type Tablero,
} from "@lib/study/escenas/cotas-inferiores";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
  Vuelo,
} from "./alg-pasos";
import { Dicho, Pulsable, RAIZ, usarJuego } from "./cotas-partes";

export type Capitulo =
  "perdedores" | "torneo" | "parejas" | "estados" | "cuenta";

const MAYOR = [
  "función adversario(a, b):",
  "    si a nunca perdió:",
  "        devolver a  # b pierde",
  "    si b nunca perdió:",
  "        devolver b  # a pierde",
  "    devolver lo coherente con lo dicho",
];

const TORNEO = [
  "función mayor(a):",
  "    m ← a[0]",
  "    para cada v en el resto de a:",
  "        si v > m:  # uno de los dos pierde",
  "            m ← v",
  "    devolver m",
];

const AMBOS = [
  "función adversario(a, b):",
  "    mirar los estados de a y b",
  "    responder lo que conceda menos unidades",
  "    # sin contradecir nada de lo ya dicho",
  "    actualizar los estados",
];

const PAREJAS: { texto: string; fases?: readonly PasoPareja["fase"][] }[] = [
  { texto: "función mayor_y_menor(a):" },
  { texto: "    si longitud(a) es par:", fases: ["inicio"] },
  { texto: "        comparar a[0] y a[1] para iniciar mayor y menor" },
  { texto: "        i ← 2" },
  { texto: "    si no:" },
  { texto: "        mayor ← a[0]; menor ← a[0]" },
  { texto: "        i ← 1" },
  { texto: "    mientras i < longitud(a):" },
  { texto: "        comparar a[i] y a[i + 1]", fases: ["pareja"] },
  {
    texto: "        comparar el grande de los dos con mayor",
    fases: ["mayor"],
  },
  {
    texto: "        comparar el pequeño de los dos con menor",
    fases: ["menor"],
  },
  { texto: "        i ← i + 2", fases: ["cierra"] },
  { texto: "    devolver mayor y menor", fases: ["fin"] },
];

const NOMBRE_ESTADO: Record<Estado, string> = {
  N: "N, aún no compite: vale 2",
  G: "G, solo ha ganado: vale 1",
  P: "P, solo ha perdido: vale 1",
  GP: "GP, hizo las dos cosas: vale 0",
};

const ALTO_FILA = 72;
const FICHA = 46;

function Ficha(props: {
  x: () => number;
  y: () => number;
  ancho: () => number;
  letra: string;
  foco: () => boolean;
  aria?: string;
  alTocar?: () => void;
}) {
  const r = () => Math.min(20, props.ancho() / 2 - 1);
  const dibujo = (
    <>
      <circle
        cx={0}
        cy={0}
        r={r()}
        stroke-width="1.5"
        data-foco={props.foco() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={0}
        y={5}
        text-anchor="middle"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {props.letra}
      </text>
    </>
  );
  return (
    <Vuelo x={props.x} y={props.y}>
      <Show when={props.alTocar} fallback={dibujo}>
        {(alTocar) => (
          <Pulsable aria={props.aria ?? props.letra} alTocar={alTocar()}>
            {dibujo}
          </Pulsable>
        )}
      </Show>
    </Vuelo>
  );
}

function Filas(props: {
  W: number;
  tablero: Tablero;
  foco: readonly number[];
  alTocar?: (k: number) => void;
}) {
  const cols = () => props.W / props.tablero.n;
  const fila = (k: number) => ESTADOS.indexOf(estadoDe(props.tablero, k));
  return (
    <svg
      role="group"
      aria-label={`Valores por estado: ${ESTADOS.map(
        (e) =>
          `${e}: ${
            Array.from({ length: props.tablero.n }, (_, k) => k)
              .filter((k) => estadoDe(props.tablero, k) === e)
              .map((k) => LETRAS[k])
              .join(" ") || "ninguno"
          }`,
      ).join(". ")}.`}
      viewBox={`0 0 ${props.W} ${ESTADOS.length * ALTO_FILA}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ESTADOS}>
        {(e, k) => (
          <g>
            <rect
              x={0}
              y={k() * ALTO_FILA + 18}
              width={props.W}
              height={FICHA + 4}
              rx="10"
              class="fill-foreground/5"
            />
            <text
              x={0}
              y={k() * ALTO_FILA + 13}
              class="fill-muted-foreground text-[12px]"
            >
              {NOMBRE_ESTADO[e]}
            </text>
          </g>
        )}
      </For>
      <For each={Array.from({ length: props.tablero.n }, (_, k) => k)}>
        {(k) => (
          <Ficha
            x={() => cols() * (k + 0.5)}
            y={() => fila(k) * ALTO_FILA + 18 + (FICHA + 4) / 2}
            ancho={cols}
            letra={LETRAS[k]!}
            foco={() => props.foco.includes(k)}
            {...(props.alTocar
              ? {
                  aria: `Comparar ${LETRAS[k]}, en estado ${estadoDe(props.tablero, k)}`,
                  alTocar: () => props.alTocar?.(k),
                }
              : {})}
          />
        )}
      </For>
    </svg>
  );
}

function TablaRegla(props: {
  estados?: readonly [Estado, Estado] | undefined;
}) {
  const activa = (a: Estado, b: Estado) =>
    props.estados?.[0] === a && props.estados?.[1] === b;
  return (
    <table class="w-full table-fixed border-separate border-spacing-1 text-center">
      <caption class="pb-1 text-left type-caption text-muted-foreground">
        La regla: qué responde y cuántas unidades concede como mucho
      </caption>
      <thead>
        <tr>
          <th scope="col" class="w-8">
            <span class="sr-only">Estados</span>
          </th>
          <For each={ESTADOS}>
            {(e) => (
              <th scope="col" class="font-mono text-[12px]">
                {e}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={ESTADOS}>
          {(a) => (
            <tr>
              <th scope="row" class="font-mono text-[12px]">
                {a}
              </th>
              <For each={ESTADOS}>
                {(b) => (
                  <td
                    data-activa={activa(a, b) ? "" : undefined}
                    class="escena-estacion rounded-lg px-0 py-1 text-[11px] leading-tight"
                  >
                    <span class="block">{CELDAS[a][b].responde}</span>
                    <span class="block font-mono text-[13px] font-semibold">
                      {CELDAS[a][b].concede}
                    </span>
                  </td>
                )}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

const leerCuantos = (texto: string, max: number) =>
  leerNumeros(texto, { min: 2, max, largoMin: 1, largoMax: 1 });

const entradaEnTexto = (t: Tablero) =>
  entradaCoherente(t)
    .map((v, k) => `${LETRAS[k]} = ${v}`)
    .join(", ");

function Bandas(props: {
  W: number;
  n: number;
  perdio: (k: number) => boolean;
  letra: (k: number) => string;
  foco: (k: number) => boolean;
  aria: string;
  alTocar?: (k: number) => void;
}) {
  const cols = () => Math.min(props.n, Math.max(4, Math.floor(props.W / 50)));
  const filas = () => Math.ceil(props.n / cols());
  const anchoCol = () => props.W / cols();
  const ALTO = 52;
  const altoBanda = () => filas() * ALTO + 26;
  const yDe = (k: number) =>
    (props.perdio(k) ? altoBanda() : 0) +
    26 +
    Math.floor(k / cols()) * ALTO +
    ALTO / 2;
  return (
    <svg
      role="group"
      aria-label={props.aria}
      viewBox={`0 0 ${props.W} ${2 * altoBanda()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={["Nunca perdió", "Ya perdió alguna vez"]}>
        {(nombre, b) => (
          <g>
            <rect
              x={0}
              y={b() * altoBanda() + 22}
              width={props.W}
              height={altoBanda() - 26}
              rx="10"
              class="fill-foreground/5"
            />
            <text
              x={0}
              y={b() * altoBanda() + 14}
              class="fill-muted-foreground text-[12px]"
            >
              {nombre}
            </text>
          </g>
        )}
      </For>
      <For each={Array.from({ length: props.n }, (_, k) => k)}>
        {(k) => (
          <Ficha
            x={() => (k % cols()) * anchoCol() + anchoCol() / 2}
            y={() => yDe(k)}
            ancho={() => Math.min(anchoCol(), 46)}
            letra={props.letra(k)}
            foco={() => props.foco(k)}
            {...(props.alTocar
              ? {
                  aria: `Comparar ${props.letra(k)}`,
                  alTocar: () => props.alTocar?.(k),
                }
              : {})}
          />
        )}
      </For>
    </svg>
  );
}

function Perdedores() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const [t, setT] = createSignal(tableroNuevo(8));
  const [elegida, setElegida] = createSignal<number>();
  const [dicho, setDicho] = createSignal("");
  const [error, setError] = createSignal("");
  usarJuego(() => raiz);

  const vivos = () => sinPerder(t());
  const acabo = () => vivos().length === 1;
  const empezar = (n: number) => {
    setT(tableroNuevo(n));
    setElegida(undefined);
    setDicho("");
  };
  const tocar = (k: number) => {
    if (acabo()) return;
    const a = elegida();
    if (a === undefined) return setElegida(k);
    setElegida(undefined);
    if (a === k) return;
    const j = compararMayor(t(), a, k);
    setT(j.tablero);
    setDicho(
      sinPerder(j.tablero).length === 1
        ? `Gana ${LETRAS[j.ganador]}. Solo ${LETRAS[sinPerder(j.tablero)[0]!]} sigue sin perder: ${j.tablero.comparaciones} comparaciones. Una entrada que coincide con todo: ${entradaEnTexto(j.tablero)}.`
        : j.concede > 0
          ? `Gana ${LETRAS[j.ganador]}: ${LETRAS[j.perdedor]} pierde por primera vez. Quedan ${sinPerder(j.tablero).length} sin perder.`
          : `Gana ${LETRAS[j.ganador]}, y ${LETRAS[j.perdedor]} ya había perdido: esta comparación no descartó a nadie.`,
    );
  };
  const declarar = () => {
    const [yo, otro] = [vivos()[0]!, vivos()[1]!];
    setDicho(
      `Dices que es ${LETRAS[yo]}. Pero ${LETRAS[otro]} nunca perdió: nada impide que sea mayor, y el adversario escribe la entrada así.`,
    );
  };
  const relato = () =>
    dicho() ||
    (elegida() === undefined
      ? `Toca dos valores para compararlos. Los ${t().n} están ocultos, y hay ${t().n} resultados posibles.`
      : `Elegiste ${LETRAS[elegida()!]}. Toca otro.`);
  const enviar = (texto: string) => {
    const l = leerCuantos(texto, 10);
    if (!l.ok) return setError(l.error);
    setError("");
    empezar(l.valores[0]!);
  };
  const lineas = () =>
    MAYOR.map((texto, k) => ({
      texto,
      activa: t().comparaciones > 0 && k >= 1 && k <= 2,
    }));

  return (
    <div ref={raiz} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Comparaciones" valor={String(t().comparaciones)} />
        <Dato
          nombre="Sin perder"
          valor={String(vivos().length)}
          activa={acabo()}
        />
        <Dato nombre="Contar dice" valor={String(minimoPreguntas(t().n, 2))} />
        <Dato nombre="Hacen falta" valor={String(t().n - 1)} />
      </div>
      <Bandas
        W={W()}
        n={t().n}
        perdio={(k) => t().perdio[k] ?? false}
        letra={(k) => LETRAS[k]!}
        foco={(k) => elegida() === k || (acabo() && vivos()[0] === k)}
        aria={`${vivos().length} valores sin perder de ${t().n}.`}
        alTocar={tocar}
      />
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class={BOTON}
          disabled={acabo()}
          onClick={declarar}
        >
          Declarar el mayor ya
        </button>
        <button
          type="button"
          class={acabo() ? PRINCIPAL : BOTON}
          onClick={() => empezar(t().n)}
        >
          Otra partida
        </button>
      </div>
      <CampoDatos
        etiqueta="Valores, de 2 a 10"
        inicial="8"
        accion="Jugar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "4", texto: "4" },
          { nombre: "10", texto: "10" },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Dicho texto={relato()} />
      </Lateral>
    </div>
  );
}

function Torneo() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoTorneo>(
    () => raiz,
    () => trazarTorneo([4, 9, 2, 7, 5, 8]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const n = () => paso().a.length;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { largoMin: 2, largoMax: 10 });
    if (!l.ok) return setError(l.error);
    if (new Set(l.valores).size !== l.valores.length)
      return setError("Usa valores distintos.");
    setError("");
    r.cargar(trazarTorneo(l.valores));
  };
  const lineas = () =>
    TORNEO.map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        (paso().fase === "compara"
          ? k === 3 || k === 4
          : paso().fase === "fin" && k === 5),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Comparaciones"
          valor={String(paso().total)}
          activa={paso().fase === "compara"}
        />
        <Dato
          nombre="Perdedores"
          valor={String(paso().perdio.filter(Boolean).length)}
        />
        <Dato nombre="Hacen falta" valor={String(n() - 1)} />
      </div>
      <Bandas
        W={ancho() - 40}
        n={n()}
        perdio={(k) => paso().perdio[k] ?? false}
        letra={(k) => String(paso().a[k])}
        foco={(k) => paso().mira.includes(k)}
        aria={`${paso().perdio.filter(Boolean).length} de ${n()} valores ya perdieron.`}
      />
      <CampoDatos
        etiqueta="Tus valores, distintos"
        inicial="4, 9, 2, 7, 5, 8"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Ya ordenado", texto: "1, 2, 3, 4" },
          { nombre: "Al revés", texto: "9, 7, 5, 3, 1" },
        ]}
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

function Parejas() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoPareja>(
    () => raiz,
    () => trazarParejas([3, 7, 1, 8, 5, 2]),
  );
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;
  const celda = () => Math.min(64, W() / paso().a.length);
  const x0 = () => (W() - celda() * paso().a.length) / 2;
  const centro = (k: number) => x0() + (k + 0.5) * celda();
  const posDe = (v: number | undefined) =>
    v === undefined ? 0 : paso().a.indexOf(v);
  const Y = 34;
  const ALTO = 48;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { largoMin: 2, largoMax: 12 });
    if (!l.ok) return setError(l.error);
    if (new Set(l.valores).size !== l.valores.length)
      return setError("Usa valores distintos.");
    setError("");
    r.cargar(trazarParejas(l.valores));
  };
  const lineas = () =>
    PAREJAS.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const Etiqueta = (props: {
    valor: () => number | undefined;
    nombre: string;
    y: number;
    d: string;
  }) => (
    <Vuelo
      x={() => Math.max(24, Math.min(W() - 24, centro(posDe(props.valor()))))}
      y={() => props.y}
    >
      <path d={props.d} class="fill-gold" />
      <text
        y={props.d.includes("-8") ? 18 : -8}
        text-anchor="middle"
        class="fill-current text-[12px] font-semibold"
      >
        {props.nombre}
      </text>
    </Vuelo>
  );
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Mayor"
          valor={String(paso().mayor ?? "?")}
          activa={paso().fase === "mayor"}
        />
        <Dato
          nombre="Menor"
          valor={String(paso().menor ?? "?")}
          activa={paso().fase === "menor"}
        />
        <Dato nombre="Comparaciones" valor={String(paso().total)} activa />
        <Dato nombre="Por separado" valor={String(paso().separado)} />
      </div>
      <svg
        role="img"
        aria-label={`Array de ${paso().a.length} valores. Mayor ${paso().mayor}, menor ${paso().menor}, ${paso().total} comparaciones.`}
        viewBox={`0 0 ${W()} ${Y + ALTO + 42}`}
        class="h-auto w-full text-foreground"
      >
        <Etiqueta
          valor={() => paso().mayor}
          nombre="mayor"
          y={Y - 6}
          d="M0 4 L-6 -4 L6 -4 Z"
        />
        <For keyed={false} each={paso().a}>
          {(v, k) => (
            <g>
              <rect
                x={x0() + k * celda() + 2}
                y={Y}
                width={celda() - 4}
                height={ALTO}
                rx="8"
                stroke-width="1.5"
                data-foco={paso().mira.includes(k) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={centro(k)}
                y={Y + ALTO / 2 + 5}
                text-anchor="middle"
                class="fill-current font-mono text-[14px] font-semibold"
              >
                {v()}
              </text>
            </g>
          )}
        </For>
        <Etiqueta
          valor={() => paso().menor}
          nombre="menor"
          y={Y + ALTO + 8}
          d="M0 -8 L-6 0 L6 0 Z"
        />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        La cota para {paso().a.length} valores es ⌈3n / 2⌉ − 2 = {paso().cota}.
      </p>
      <CampoDatos
        etiqueta="Tu array, valores distintos"
        inicial="3, 7, 1, 8, 5, 2"
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Impar", texto: "4, 9, 2, 6, 1" },
          { nombre: "Ordenado", texto: "1, 2, 3, 4, 5, 6, 7, 8" },
        ]}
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

function Estados() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const ancho = usarAncho(() => raiz);
  const [t, setT] = createSignal(tableroNuevo(6));
  const [elegida, setElegida] = createSignal<number>();
  const [dicho, setDicho] = createSignal("");
  const [celda, setCelda] = createSignal<readonly [Estado, Estado]>();
  const [error, setError] = createSignal("");
  usarJuego(() => raiz);

  const n = () => t().n;
  const acabo = () => unidadesDe(t()) === 0;
  const empezar = (m: number) => {
    setT(tableroNuevo(m));
    setElegida(undefined);
    setCelda(undefined);
    setDicho("");
  };
  const tocar = (k: number) => {
    if (acabo()) return;
    const a = elegida();
    if (a === undefined) return setElegida(k);
    setElegida(undefined);
    if (a === k) return;
    const j = compararAmbos(t(), a, k);
    setT(j.tablero);
    setCelda(j.estados);
    const quedan = unidadesDe(j.tablero);
    setDicho(
      quedan === 0
        ? `Gana ${LETRAS[j.ganador]}. Ya sabes el mayor y el menor, con ${j.tablero.comparaciones} comparaciones. La cota es ${cotaMayorMenor(n())}. Una entrada que coincide con todo: ${entradaEnTexto(j.tablero)}.`
        : `${LETRAS[a]} (${j.estados[0]}) con ${LETRAS[k]} (${j.estados[1]}): gana ${LETRAS[j.ganador]} y concede ${j.concede}. Faltan ${quedan} unidades.`,
    );
  };
  const relato = () =>
    dicho() ||
    (elegida() === undefined
      ? `Toca dos valores para compararlos. Hay ${2 * n() - 2} unidades que aprender, y el adversario las suelta lo más despacio que puede.`
      : `Elegiste ${LETRAS[elegida()!]}. Toca otro.`);
  const enviar = (texto: string) => {
    const l = leerCuantos(texto, 6);
    if (!l.ok) return setError(l.error);
    setError("");
    empezar(l.valores[0]!);
  };
  const lineas = () =>
    AMBOS.map((texto, k) => ({
      texto,
      activa: t().comparaciones > 0 && k === 2,
    }));
  return (
    <div ref={raiz} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Comparaciones" valor={String(t().comparaciones)} />
        <Dato nombre="Faltan" valor={`${unidadesDe(t())} unidades`} activa />
        <Dato nombre="Cota" valor={String(cotaMayorMenor(n()))} />
      </div>
      <Filas
        W={ancho() - 40}
        tablero={t()}
        foco={elegida() === undefined ? [] : [elegida()!]}
        alTocar={tocar}
      />
      <TablaRegla estados={celda()} />
      <button
        type="button"
        class={`self-start ${acabo() ? PRINCIPAL : BOTON}`}
        onClick={() => empezar(n())}
      >
        Otra partida
      </button>
      <CampoDatos
        etiqueta="Valores, de 2 a 6"
        inicial="6"
        accion="Jugar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "4", texto: "4" },
          { nombre: "5", texto: "5" },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Dicho texto={relato()} />
      </Lateral>
    </div>
  );
}

function Cuenta() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCuenta>(
    () => raiz,
    () => trazarCuenta(6),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const t = () => paso().tablero;
  const enviar = (texto: string) => {
    const l = leerCuantos(texto, 12);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarCuenta(l.valores[0]!));
  };
  const lineas = () =>
    AMBOS.map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().fase === "responde" && k === 2,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Comparaciones" valor={String(t().comparaciones)} />
        <Dato nombre="Faltan" valor={`${unidadesDe(t())} unidades`} activa />
        <Dato nombre="N con N" valor={String(paso().dobles)} />
        <Dato nombre="Cota" valor={String(paso().cota)} />
      </div>
      <Filas
        W={ancho() - 40}
        tablero={t()}
        foco={[paso().a, paso().b].filter((x) => x !== undefined)}
      />
      <TablaRegla estados={paso().estados} />
      <CampoDatos
        etiqueta="Valores, de 2 a 12"
        inicial="6"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "7", texto: "7" },
          { nombre: "12", texto: "12" },
        ]}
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

export default function EscenaUnidades(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Cuenta />}>
      <Match when={props.capitulo === "perdedores"}>
        <Perdedores />
      </Match>
      <Match when={props.capitulo === "torneo"}>
        <Torneo />
      </Match>
      <Match when={props.capitulo === "parejas"}>
        <Parejas />
      </Match>
      <Match when={props.capitulo === "estados"}>
        <Estados />
      </Match>
    </Switch>
  );
}
