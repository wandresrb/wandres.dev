/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  LARGO_PATRON,
  leerPalabra,
  trazarBordes,
  trazarCadena,
  trazarCalculo,
  trazarEncaje,
  trazarTabla,
  type PasoBorde,
  type PasoCadena,
  type PasoCalculo,
  type PasoEncaje,
} from "@lib/study/escenas/cadenas";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import {
  CASILLA_ALTO,
  Casilla,
  letras,
  type TonoCasilla,
} from "./cadenas-partes";

export type Capitulo = "encaje" | "bordes" | "tabla" | "calcular" | "cadena";

const CELDA_MAX = 48;
const CLASE = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

function usarPalabra(minimo: number, cargar: (p: string) => void) {
  const [error, setError] = createSignal("");
  const enviar = (texto: string) => {
    const l = leerPalabra(texto, minimo, LARGO_PATRON);
    if (!l.ok) return setError(l.error);
    setError("");
    cargar(l.palabra);
  };
  return { error, enviar };
}

const CODIGO_DESLIZAR = [
  { texto: "# coincidieron m − 1 letras y falla p[m − 1]", clave: "leido" },
  { texto: "para d desde 1 hasta m − 1:", clave: "prueba" },
  { texto: "    si p encaja con lo leído, desplazado d:", clave: "prueba" },
  { texto: "        seguir en p[m − 1 − d]", clave: "borde" },
];

function Encaje() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoEncaje>(
    () => raiz,
    () => trazarEncaje("abcabd"),
  );
  const { error, enviar } = usarPalabra(2, (p) => r.cargar(trazarEncaje(p)));
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const m = () => paso().p.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / (2 * m() - 1)));
  const xDe = (k: number) => k * celda();
  const marcar = () => !r.espera();
  const tono = (k: number): TonoCasilla => {
    const p = paso();
    if (p.fase === "leido") return k === p.leidas ? "mal" : "elegible";
    if (!marcar()) return undefined;
    if (k === p.borde && p.fase === "borde") return "foco";
    const marca = k < p.marcas.length ? p.marcas[k] : undefined;
    return marca === "distinta"
      ? "mal"
      : marca === "igual"
        ? "elegible"
        : undefined;
  };
  const lineas = () =>
    CODIGO_DESLIZAR.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && l.clave === paso().fase,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Letras leídas" valor={String(paso().leidas)} />
        <Dato nombre="Deslizas" valor={String(paso().d)} activa />
        <Dato
          nombre="Letras que se conservan"
          valor={paso().fase === "borde" ? String(paso().borde) : "—"}
          activa={paso().fase === "borde"}
        />
      </div>
      <svg
        role="img"
        aria-label={`Lo leído del texto y, debajo, el patrón ${paso().p} deslizado ${paso().d} posiciones.`}
        viewBox={`0 0 ${lienzo()} 104`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={letras(paso().p)}>
          {(v, k) => (
            <Casilla
              x={xDe(k)}
              y={6}
              w={celda()}
              letra={k < paso().leidas ? v() : "?"}
              tono={k === paso().leidas ? "tenue" : undefined}
            />
          )}
        </For>
        <Vuelo x={() => xDe(paso().d)} y={() => 0}>
          <For keyed={false} each={letras(paso().p)}>
            {(v, k) => (
              <Casilla
                x={k * celda()}
                y={60}
                w={celda()}
                letra={v()}
                tono={tono(k)}
              />
            )}
          </For>
        </Vuelo>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Arriba, lo leído del texto; el signo ? es la letra que falló, que aún no
        hace falta. Debajo, el patrón: en rojo, las letras que chocan con la de
        encima.
      </p>
      <CampoDatos
        etiqueta="Tu patrón"
        inicial="abcabd"
        accion="Deslizar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "aaab", texto: "aaab" },
          { nombre: "abcd", texto: "abcd" },
          { nombre: "ababac", texto: "ababac" },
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

const CODIGO_BORDES = [
  { texto: "función mayor_borde(s):" },
  { texto: "    para l desde longitud(s) − 1 hasta 1:", fases: ["prueba"] },
  { texto: "        si s[0..l − 1] = últimas l letras:", fases: ["prueba"] },
  { texto: "            devolver l", fases: ["fin"] },
  { texto: "    devolver 0", fases: ["fin"] },
];

const CODIGO_TABLA = [
  { texto: "para i desde 0 hasta longitud(p) − 1:", fases: ["prueba"] },
  { texto: "    f[i] ← mayor_borde(p[0..i])", fases: ["prueba"] },
  { texto: "# se calcula sin repetir tanto trabajo: más adelante" },
];

const Y_PREFIJO = 22;
const Y_CADENA = 66;
const Y_SUFIJO = 110;

function Prefijos(props: { tabla: boolean }) {
  let raiz: HTMLDivElement | undefined;
  const trazar = (s: string) =>
    props.tabla ? trazarTabla(s) : trazarBordes(s);
  const inicial = props.tabla ? "ababaca" : "abcab";
  const r = usarPasos<PasoBorde>(
    () => raiz,
    () => trazar(inicial),
  );
  const { error, enviar } = usarPalabra(2, (p) => r.cargar(trazar(p)));
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().s.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const alto = () => (props.tabla ? 196 : 166);

  const largo = () => (props.tabla && r.espera() ? 0 : paso().largo);
  const inicioSufijo = () => paso().hasta - largo() + 1;
  const prefijo = () => paso().s.slice(0, largo());
  const sufijo = () => paso().s.slice(inicioSufijo(), paso().hasta + 1);
  const tonoCopia = (k: number): TonoCasilla => {
    if (r.espera()) return undefined;
    return prefijo()[k] === sufijo()[k] ? "foco" : "mal";
  };
  const valor = (k: number) => {
    const v = paso().f[k];
    if (v === undefined || v < 0) return "";
    return k === paso().hasta && r.espera() ? "?" : String(v);
  };
  const codigo = () => (props.tabla ? CODIGO_TABLA : CODIGO_BORDES);
  const lineas = () =>
    codigo().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={props.tabla}
          fallback={
            <>
              <Dato nombre="Largo" valor={String(paso().largo)} />
              <Dato
                nombre="¿Es borde?"
                valor={
                  r.espera() || paso().fase === "inicio"
                    ? "—"
                    : paso().iguales
                      ? "Sí"
                      : "No"
                }
                activa={!r.espera() && paso().iguales}
              />
              <Dato
                nombre="Bordes hallados"
                valor={paso().bordes.join(", ") || "ninguno"}
              />
            </>
          }
        >
          <Dato nombre="i" valor={String(paso().hasta)} />
          <Dato nombre="Prefijo" valor={paso().s.slice(0, paso().hasta + 1)} />
          <Dato
            nombre="Mayor borde"
            valor={r.espera() ? "—" : prefijo() || "ninguno"}
            activa
          />
        </Show>
      </div>
      <svg
        role="img"
        aria-label={`La cadena ${paso().s}, con su principio ${prefijo()} arriba y su final ${sufijo()} abajo.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={largo() > 0}>
          <text
            x={xDe(0)}
            y={14}
            class="fill-muted-foreground font-sans text-[12px]"
          >
            principio
          </text>
          <text
            x={xDe(paso().hasta + 1)}
            y={Y_SUFIJO + CASILLA_ALTO + 15}
            text-anchor="end"
            class="fill-muted-foreground font-sans text-[12px]"
          >
            final
          </text>
        </Show>
        <For keyed={false} each={letras(prefijo())}>
          {(v, k) => (
            <Casilla
              x={xDe(k)}
              y={Y_PREFIJO}
              w={celda()}
              letra={v()}
              tono={tonoCopia(k)}
            />
          )}
        </For>
        <For keyed={false} each={letras(paso().s)}>
          {(v, k) => (
            <Casilla
              x={xDe(k)}
              y={Y_CADENA}
              w={celda()}
              letra={v()}
              tono={k > paso().hasta ? "tenue" : undefined}
            />
          )}
        </For>
        <For keyed={false} each={letras(sufijo())}>
          {(v, k) => (
            <Casilla
              x={xDe(inicioSufijo() + k)}
              y={Y_SUFIJO}
              w={celda()}
              letra={v()}
              tono={tonoCopia(k)}
            />
          )}
        </For>
        <Show when={props.tabla}>
          <For keyed={false} each={letras(paso().s)}>
            {(_, k) => (
              <text
                x={xDe(k) + celda() / 2}
                y={186}
                text-anchor="middle"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {valor(k)}
              </text>
            )}
          </For>
        </Show>
      </svg>
      <Show when={props.tabla}>
        <p class="m-0 type-caption text-muted-foreground">
          La fila de números es la tabla f: un valor por cada prefijo.
        </p>
      </Show>
      <CampoDatos
        etiqueta={props.tabla ? "Tu patrón" : "Tu cadena"}
        inicial={inicial}
        accion="Probar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          props.tabla
            ? [
                { nombre: "abcabd", texto: "abcabd" },
                { nombre: "aaaa", texto: "aaaa" },
              ]
            : [
                { nombre: "aaaa", texto: "aaaa" },
                { nombre: "abc", texto: "abc" },
                { nombre: "abcabc", texto: "abcabc" },
              ]
        }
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

const CODIGO_CALCULO: {
  texto: string;
  fases?: readonly PasoCalculo["fase"][];
}[] = [
  { texto: "función tabla_de_bordes(p):" },
  { texto: "    f[0] ← 0", fases: ["inicio"] },
  { texto: "    k ← 0", fases: ["inicio"] },
  { texto: "    para i desde 1 hasta longitud(p) − 1:" },
  { texto: "        mientras k > 0 y p[i] ≠ p[k]:", fases: ["falla"] },
  { texto: "            k ← f[k − 1]", fases: ["cae"] },
  { texto: "        si p[i] = p[k]:", fases: ["sube", "cero"] },
  { texto: "            k ← k + 1", fases: ["sube"] },
  { texto: "        f[i] ← k", fases: ["sube", "cero"] },
  { texto: "    devolver f", fases: ["fin"] },
];

function Calculo() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoCalculo>(
    () => raiz,
    () => trazarCalculo("ababaca"),
  );
  const { error, enviar } = usarPalabra(2, (p) => r.cargar(trazarCalculo(p)));
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const m = () => paso().p.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / m()));
  const x0 = () => (lienzo() - celda() * m()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const mira = () => paso().i - paso().s;
  const tono = (k: number): TonoCasilla => {
    if (paso().fase === "inicio" || paso().fase === "fin") return undefined;
    if (k === mira() && paso().marca === "distinta") return "mal";
    if (k === mira() && paso().marca === "igual") return "foco";
    return k < paso().k ? "elegible" : undefined;
  };
  const lineas = () =>
    CODIGO_CALCULO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="i" valor={String(paso().i)} />
        <Dato nombre="k" valor={String(paso().k)} activa />
        <Dato nombre="Letra i" valor={paso().p[paso().i] ?? ""} />
      </div>
      <svg
        role="img"
        aria-label={`El patrón ${paso().p} y una copia suya desplazada ${paso().s} posiciones. i vale ${paso().i} y k vale ${paso().k}.`}
        viewBox={`0 0 ${lienzo()} 172`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={letras(paso().p)}>
          {(v, k) => (
            <>
              <text
                x={xDe(k) + celda() / 2}
                y={12}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {k}
              </text>
              <Casilla
                x={xDe(k)}
                y={18}
                w={celda()}
                letra={v()}
                tono={
                  k === paso().i && paso().fase !== "fin" ? "foco" : undefined
                }
              />
              <text
                x={xDe(k) + celda() / 2}
                y={166}
                text-anchor="middle"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {paso().f[k]! < 0 ? "" : paso().f[k]}
              </text>
            </>
          )}
        </For>
        <Vuelo x={() => xDe(paso().s)} y={() => 0}>
          <For keyed={false} each={letras(paso().p)}>
            {(v, k) => (
              <Show when={paso().s + k < m()}>
                <Casilla
                  x={k * celda()}
                  y={72}
                  w={celda()}
                  letra={v()}
                  tono={tono(k)}
                />
              </Show>
            )}
          </For>
        </Vuelo>
        <Show when={paso().marca}>
          <Vuelo x={() => xDe(paso().i) + celda() / 2} y={() => 0}>
            <text
              y={67}
              text-anchor="middle"
              class="fill-foreground font-mono text-[15px] font-semibold"
            >
              {paso().marca === "igual" ? "=" : "≠"}
            </text>
          </Vuelo>
        </Show>
        <text
          x={xDe(0)}
          y={134}
          class="fill-muted-foreground font-sans text-[12px]"
        >
          Tabla f, según se llena
        </text>
      </svg>
      <CampoDatos
        etiqueta="Tu patrón"
        inicial="ababaca"
        accion="Calcular"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "abcabd", texto: "abcabd" },
          { nombre: "aaaab", texto: "aaaab" },
          { nombre: "abacabab", texto: "abacabab" },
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

const CODIGO_CADENA = [
  { texto: "# prefijos que terminan justo en t[i − 1]" },
  { texto: "j ← los que coincidían" },
  { texto: "mientras j > 0 y t[i] ≠ p[j]:" },
  { texto: "    j ← f[j − 1]  # el siguiente candidato" },
];

const FILA_ALTO = 36;

function Cadena() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoCadena>(
    () => raiz,
    () => trazarCadena("ababa"),
  );
  const { error, enviar } = usarPalabra(2, (p) => r.cargar(trazarCadena(p)));
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const m = () => paso().p.length;
  const izquierda = 28;
  const celda = createMemo(() =>
    Math.min(CELDA_MAX, (lienzo() - izquierda) / m()),
  );
  const xDe = (k: number) => izquierda + k * celda();
  const yDe = (fila: number) => 4 + fila * FILA_ALTO;
  const hallados = () =>
    paso()
      .filas.filter((f) => f.encaja)
      .map((f) => f.largo)
      .join(", ");
  const oculta = (q: number) =>
    Boolean(r.espera()) && q === paso().filas.length - 1;
  const lineas = () =>
    CODIGO_CADENA.map((l, k) => ({
      texto: l.texto,
      activa: k === (paso().fin ? 3 : 1),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Encajan" valor={hallados()} activa />
      </div>
      <svg
        role="img"
        aria-label={`Prefijos de ${paso().p} alineados por su final. Encajan los de largo ${hallados()}.`}
        viewBox={`0 0 ${lienzo()} ${(m() + 1) * FILA_ALTO + 8}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().filas}>
          {(fila, q) => (
            <>
              <text
                x={0}
                y={yDe(q) + 22}
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {fila().largo}
              </text>
              <For keyed={false} each={letras(paso().p.slice(0, fila().largo))}>
                {(v, k) => (
                  <Casilla
                    x={xDe(m() - fila().largo + k)}
                    y={yDe(q)}
                    w={celda()}
                    h={FILA_ALTO - 6}
                    letra={v()}
                    tono={
                      oculta(q)
                        ? "elegible"
                        : !fila().encaja
                          ? "tenue"
                          : q === 0
                            ? undefined
                            : "foco"
                    }
                  />
                )}
              </For>
              <Show when={fila().largo > 0 && !fila().encaja && !oculta(q)}>
                <line
                  x1={xDe(m() - fila().largo)}
                  x2={xDe(m())}
                  y1={yDe(q) + (FILA_ALTO - 6) / 2}
                  y2={yDe(q) + (FILA_ALTO - 6) / 2}
                  stroke-width="1.5"
                  class="stroke-destructive"
                />
              </Show>
            </>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        A la izquierda, el largo de cada prefijo. Todos terminan en la misma
        columna; los tachados no coinciden con lo leído.
      </p>
      <CampoDatos
        etiqueta="Lo último leído"
        inicial="ababa"
        accion="Probar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "aaaa", texto: "aaaa" },
          { nombre: "abacaba", texto: "abacaba" },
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

export default function EscenaBordes(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <Switch fallback={<Prefijos tabla={c === "tabla"} />}>
      <Match when={c === "encaje"}>
        <Encaje />
      </Match>
      <Match when={c === "calcular"}>
        <Calculo />
      </Match>
      <Match when={c === "cadena"}>
        <Cadena />
      </Match>
    </Switch>
  );
}
