/** @jsxImportSource @solidjs/web */
import { For, Match, onCleanup, onSettled, Show, Switch } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { EditorView } from "@codemirror/view";
import {
  ejecutar,
  salidaDeRustc,
  type Ejecucion,
  type Sustitucion,
} from "@lib/codigo/rust-basico";
import { montarPizarra, type Herramienta, type Pizarra } from "@lib/pizarra";
import {
  BrushIcon,
  CheckIcon,
  CloudUploadIcon,
  CodeIcon,
  EraserIcon,
  FileTextIcon,
  HistoryIcon,
  MaximizeIcon,
  MoveUpRightIcon,
  PencilIcon,
  PlayIcon,
  RotateCcwIcon,
  SquareIcon,
  SquareTerminalIcon,
  TerminalIcon,
  TypeIcon,
  Undo2Icon,
  XIcon,
} from "@ui/solid/icons";
import { styled } from "@ui/solid/style";
import { ConCodigo } from "./EjercicioCodigo";
import "./ExamenCodigo.css";
import type { Lenguaje } from "./editor";

type Prueba = {
  nombre: string;
  oculta?: boolean;
  sustituir?: Sustitucion;
  salida?: string[];
};

type Envio = { n: number; hora: string; resultados: boolean[] };

const nombres: Record<Lenguaje, string> = { rust: "Rust", cpp: "C++" };

const herramientas: {
  id: Herramienta;
  nombre: string;
  Icono: typeof PencilIcon;
}[] = [
  { id: "lapiz", nombre: "Lápiz", Icono: PencilIcon },
  { id: "flecha", nombre: "Flecha", Icono: MoveUpRightIcon },
  { id: "rectangulo", nombre: "Rectángulo", Icono: SquareIcon },
  { id: "texto", nombre: "Texto", Icono: TypeIcon },
  { id: "borrador", nombre: "Borrador", Icono: EraserIcon },
];

const colores = [
  { id: null, nombre: "Color del texto", muestra: "var(--foreground)" },
  { id: "#8db4e0", nombre: "Azul", muestra: "#8db4e0" },
  { id: "#ef7a62", nombre: "Rojo", muestra: "#ef7a62" },
];

const leer = <T,>(clave: string, otro: T): T => {
  try {
    const v = localStorage.getItem(clave);
    return v === null ? otro : (JSON.parse(v) as T);
  } catch {
    return otro;
  }
};
const escribir = (clave: string, valor: unknown) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {}
};

export default function ExamenCodigo(props: {
  lenguaje: Lenguaje;
  paso: string;
  titulo: string;
  clase: string;
  etiquetas: string[];
  enunciado: string[];
  datos: string;
  restricciones: string[];
  minutos: number;
  envios: number;
  paquete: string;
  archivo: string;
  inicio: string;
  salida: string[];
  pruebas: Prueba[];
}) {
  let base = "";
  const [izquierda, setIzquierda] = createSignal<
    "enunciado" | "pizarra" | "envios"
  >("enunciado");
  const [abajo, setAbajo] = createSignal<"salida" | "terminal">("salida");
  const [ampliado, setAmpliado] = createSignal(false);
  const [codigo, setCodigo] = createSignal(props.inicio);
  const [cursor, setCursor] = createSignal<[number, number]>([1, 1]);
  const [corrida, setCorrida] = createSignal<{
    codigo: string;
    r: Ejecucion;
  }>();
  const [envios, setEnvios] = createSignal<Envio[]>([]);
  const [restante, setRestante] = createSignal(props.minutos * 60);
  const [herramienta, setHerramienta] = createSignal<Herramienta>("lapiz");
  const [color, setColor] = createSignal<string | null>(null);
  const [anchoIzq, setAnchoIzq] = createSignal(40);
  const [altoAbajo, setAltoAbajo] = createSignal(300);

  const quedan = () => props.envios - envios().length;
  const sinTiempo = () => restante() <= 0;

  let raiz: HTMLElement | undefined;
  let padre: HTMLDivElement | undefined;
  let lienzo: HTMLCanvasElement | undefined;
  let editor: EditorView | undefined;
  let pizarra: Pizarra | undefined;

  const correr = () => {
    const r = ejecutar(codigo());
    setCorrida({ codigo: codigo(), r });
    setAbajo(r.compila === false ? "terminal" : "salida");
  };

  const aprobada = (prueba: Prueba) => {
    const r = ejecutar(codigo(), prueba.sustituir);
    if (r.compila !== true || r.panico) return false;
    return (
      !prueba.salida ||
      JSON.stringify(r.salida) === JSON.stringify(prueba.salida)
    );
  };

  const enviar = () => {
    if (quedan() <= 0 || sinTiempo()) return;
    const ahora = new Date();
    const nuevo: Envio = {
      n: envios().length + 1,
      hora: ahora.toLocaleTimeString("es", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      resultados: props.pruebas.map(aprobada),
    };
    const todos = [...envios(), nuevo];
    setEnvios(todos);
    escribir(`${base}:envios`, todos);
    setIzquierda("envios");
    setAmpliado(false);
  };

  const reiniciar = () => {
    if (!editor) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: props.inicio },
    });
  };

  const formato = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  onSettled(() => {
    base = `examen:${location.pathname}`;
    setCodigo(leer<string>(`${base}:codigo`, props.inicio));
    setEnvios(leer<Envio[]>(`${base}:envios`, []));
    setAnchoIzq(leer<number>(`${base}:ancho`, 40));
    setAltoAbajo(leer<number>(`${base}:alto`, 300));
    let inicio = leer<number | null>(`${base}:inicio`, null);
    if (inicio === null) {
      inicio = Date.now();
      escribir(`${base}:inicio`, inicio);
    }
    const reloj = document.querySelector<HTMLElement>("[data-reloj-examen]");
    const tic = () => {
      const s = Math.max(
        0,
        props.minutos * 60 - Math.floor((Date.now() - inicio!) / 1000),
      );
      setRestante(s);
      if (reloj) reloj.textContent = formato(s);
    };
    tic();
    const intervalo = setInterval(tic, 1000);
    let observador: ResizeObserver | undefined;

    void import("./editor").then((m) => {
      if (!padre) return;
      padre.replaceChildren();
      editor = m.crearEditor({
        padre,
        lenguaje: props.lenguaje,
        codigo: codigo(),
        etiqueta: "Tu solución del examen",
        textoVacio: "Escribe tu programa dentro de main",
        alCambiar: (c) => {
          setCodigo(c);
          escribir(`${base}:codigo`, c);
        },
        alMover: (l, c) => setCursor([l, c]),
        alEnviar: correr,
      });
    });

    if (lienzo) {
      pizarra = montarPizarra(
        lienzo,
        () => `clase:${location.pathname}:pizarra:${props.paso}`,
      );
      observador = new ResizeObserver(() => {
        if (lienzo!.clientWidth > 0) pizarra!.cargar();
      });
      observador.observe(lienzo);
    }
    return () => {
      clearInterval(intervalo);
      observador?.disconnect();
      pizarra?.destruir();
    };
  });
  onCleanup(() => editor?.destroy());

  const arrastrar = (eje: "x" | "y") => (e: PointerEvent) => {
    if (!raiz) return;
    const separador = e.currentTarget as HTMLElement;
    separador.setPointerCapture(e.pointerId);
    const caja = raiz.getBoundingClientRect();
    const mover = (m: PointerEvent) => {
      if (eje === "x")
        setAnchoIzq(
          Math.min(
            65,
            Math.max(24, ((m.clientX - caja.left) / caja.width) * 100),
          ),
        );
      else
        setAltoAbajo(
          Math.min(caja.height - 160, Math.max(120, caja.bottom - m.clientY)),
        );
    };
    const soltar = () => {
      separador.removeEventListener("pointermove", mover);
      escribir(`${base}:ancho`, anchoIzq());
      escribir(`${base}:alto`, altoAbajo());
    };
    separador.addEventListener("pointermove", mover);
    separador.addEventListener("pointerup", soltar, { once: true });
  };
  const teclado = (eje: "x" | "y") => (e: KeyboardEvent) => {
    const paso = e.shiftKey ? 10 : 2;
    if (eje === "x" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      setAnchoIzq((a) =>
        Math.min(65, Math.max(24, a + (e.key === "ArrowLeft" ? -paso : paso))),
      );
    }
    if (eje === "y" && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      setAltoAbajo((a) =>
        Math.max(120, a + (e.key === "ArrowUp" ? paso * 10 : -paso * 10)),
      );
    }
  };

  const mejor = () =>
    Math.max(0, ...envios().map((e) => e.resultados.filter(Boolean).length));

  const comparacion = () => {
    const c = corrida();
    if (!c || c.r.compila !== true) return [];
    const salio = c.r.salida;
    const filas = Math.max(props.salida.length, salio.length);
    return Array.from({ length: filas }, (_, i) => ({
      n: i + 1,
      debe: props.salida[i],
      salio: salio[i],
      bien: props.salida[i] === salio[i],
    }));
  };
  const coincide = () =>
    comparacion().length > 0 &&
    comparacion().every((f) => f.bien) &&
    !(
      corrida()?.r.compila === true &&
      (corrida()!.r as { panico?: string }).panico
    );

  const pestana = (activa: boolean) =>
    `examen-pestana focus-ring${activa ? " examen-pestana-activa" : ""}`;

  return (
    <section
      ref={[
        (el) => {
          raiz = el;
        },
        styled(() => ({
          "--examen-izq": `${anchoIzq()}%`,
          "--examen-abajo": `${altoAbajo()}px`,
        })),
      ]}

      class={["examen not-prose", { "examen-ampliado": ampliado() }]}
      aria-label="Examen"
    >
      <div class="examen-panel examen-izquierda">
        <div
          class="examen-cabeza"
          role="tablist"
          aria-label="Enunciado, pizarra y envíos"
        >
          <button
            type="button"
            role="tab"
            aria-selected={izquierda() === "enunciado" ? "true" : "false"}
            class={pestana(izquierda() === "enunciado")}
            onClick={() => setIzquierda("enunciado")}
          >
            <FileTextIcon aria-hidden="true" class="size-4" />
            Enunciado
          </button>
          <span class="examen-divisor" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={izquierda() === "pizarra" ? "true" : "false"}
            class={pestana(izquierda() === "pizarra")}
            onClick={() => setIzquierda("pizarra")}
          >
            <BrushIcon aria-hidden="true" class="size-4" />
            Pizarra
          </button>
          <span class="examen-divisor" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={izquierda() === "envios" ? "true" : "false"}
            class={pestana(izquierda() === "envios")}
            onClick={() => setIzquierda("envios")}
          >
            <HistoryIcon aria-hidden="true" class="size-4" />
            Envíos
            <span class="examen-cuenta">{envios().length}</span>
          </button>
        </div>

        <div class="examen-enunciado" hidden={izquierda() !== "enunciado"}>
          <h3 class="examen-titulo">{props.titulo}</h3>
          <div class="examen-chips">
            <span class="examen-chip examen-chip-clase">{props.clase}</span>
            <For each={props.etiquetas}>
              {(e) => (
                <span
                  class={["examen-chip", { "font-mono": !e.includes(" ") }]}
                >
                  {e}
                </span>
              )}
            </For>
            <span class="examen-chip examen-chip-borde">
              {props.envios} envíos · {props.minutos} min
            </span>
          </div>
          <For each={props.enunciado}>
            {(p) => (
              <p class="examen-parrafo">
                <ConCodigo texto={p} />
              </p>
            )}
          </For>
          <h4 class="examen-subtitulo">Ejemplo</h4>
          <div class="examen-ejemplo">
            <div>
              <span class="text-muted-foreground">Datos:</span> {props.datos}
            </div>
            <div class="mt-2 text-muted-foreground">Salida:</div>
            <For each={props.salida}>{(l) => <div>{l}</div>}</For>
          </div>
          <h4 class="examen-subtitulo">Restricciones</h4>
          <ul class="examen-restricciones">
            <For each={props.restricciones}>
              {(r) => (
                <li>
                  <ConCodigo texto={r} />
                </li>
              )}
            </For>
          </ul>
          <h4 class="examen-subtitulo">Pruebas al enviar</h4>
          <div class="examen-pruebas">
            <For each={props.pruebas}>
              {(p, i) => (
                <div class="examen-prueba">
                  <span class="type-caption text-muted-foreground">
                    Prueba {i() + 1}
                    {p.oculta ? " · oculta" : ""}
                  </span>
                  <span class="font-semibold">{p.nombre}</span>
                </div>
              )}
            </For>
          </div>
        </div>

        <div class="examen-pizarra" hidden={izquierda() !== "pizarra"}>
          <div
            class="examen-pizarra-barra"
            role="toolbar"
            aria-label="Herramientas de la pizarra"
          >
            <For each={herramientas}>
              {(h) => (
                <button
                  type="button"
                  class="examen-icono focus-ring"
                  aria-label={h.nombre}
                  title={h.nombre}
                  aria-pressed={herramienta() === h.id ? "true" : "false"}
                  onClick={() => {
                    setHerramienta(h.id);
                    pizarra?.herramienta(h.id);
                  }}
                >
                  <h.Icono aria-hidden="true" class="size-[18px]" />
                </button>
              )}
            </For>
            <span class="examen-divisor" aria-hidden="true" />
            <For each={colores}>
              {(c) => (
                <button
                  type="button"
                  class="examen-color focus-ring"
                  aria-label={c.nombre}
                  title={c.nombre}
                  aria-pressed={color() === c.id ? "true" : "false"}
                  ref={styled(() => ({ "--muestra": c.muestra }))}
                  onClick={() => {
                    setColor(c.id);
                    pizarra?.color(c.id);
                  }}
                />
              )}
            </For>
            <span class="examen-divisor" aria-hidden="true" />
            <button
              type="button"
              class="examen-icono focus-ring"
              aria-label="Deshacer"
              title="Deshacer"
              onClick={() => pizarra?.deshacer()}
            >
              <Undo2Icon aria-hidden="true" class="size-[18px]" />
            </button>
            <button
              type="button"
              class="examen-icono focus-ring"
              aria-label="Borrar todo"
              title="Borrar todo"
              onClick={() => pizarra?.borrar()}
            >
              <XIcon aria-hidden="true" class="size-[18px]" />
            </button>
          </div>
          <canvas
            ref={lienzo}
            class="examen-lienzo"
            aria-label="Pizarra para dibujar"
          />
        </div>

        <div class="examen-envios" hidden={izquierda() !== "envios"}>
          <Show
            when={envios().length > 0}
            fallback={
              <div class="examen-vacio">
                <div class="flex gap-2" aria-hidden="true">
                  <For each={Array.from({ length: props.envios })}>
                    {() => <span class="examen-casilla" />}
                  </For>
                </div>
                <p class="type-body font-semibold">Todavía no envías</p>
                <p class="type-body-sm max-w-[22rem] text-muted-foreground">
                  Tienes {props.envios} envíos. Cada uno corre las{" "}
                  {props.pruebas.length} pruebas y queda aquí con su resultado.
                  Cuenta el mejor.
                </p>
              </div>
            }
          >
            <p class="type-body-sm text-muted-foreground">
              Cuenta el mejor: {mejor()} de {props.pruebas.length} pruebas. Te
              quedan {quedan()} envíos.
            </p>
            <ol class="examen-lista-envios">
              <For each={[...envios()].reverse()}>
                {(e) => {
                  const pasadas = e.resultados.filter(Boolean).length;
                  return (
                    <li class="examen-envio">
                      <div class="flex items-baseline gap-3">
                        <span class="font-semibold">Envío {e.n}</span>
                        <span class="type-caption text-muted-foreground">
                          {e.hora}
                        </span>
                        <span
                          class={[
                            "ml-auto type-body-sm font-semibold",
                            {
                              "text-success": pasadas === e.resultados.length,
                              "text-destructive": pasadas < e.resultados.length,
                            },
                          ]}
                        >
                          {pasadas} de {e.resultados.length}
                        </span>
                      </div>
                      <ul class="examen-resultados">
                        <For each={props.pruebas}>
                          {(p, i) => (
                            <li class={{ "examen-mal": !e.resultados[i()] }}>
                              <Show
                                when={e.resultados[i()]}
                                fallback={
                                  <XIcon aria-label="No pasó" class="size-4" />
                                }
                              >
                                <CheckIcon aria-label="Pasó" class="size-4" />
                              </Show>
                              {p.nombre}
                            </li>
                          )}
                        </For>
                      </ul>
                    </li>
                  );
                }}
              </For>
            </ol>
          </Show>
        </div>
      </div>

      <div
        class="examen-separador examen-separador-x focus-ring"
        role="separator"
        aria-orientation="vertical"
        aria-label="Cambiar el ancho de los paneles"
        aria-valuenow={Math.round(anchoIzq())}
        aria-valuemin={24}
        aria-valuemax={65}
        tabindex="0"
        onPointerDown={arrastrar("x")}
        onKeyDown={teclado("x")}
      >
        <span />
      </div>

      <div class="examen-derecha">
        <div class="examen-panel examen-codigo">
          <div class="examen-cabeza">
            <span class="examen-cabeza-titulo">
              <CodeIcon aria-hidden="true" class="size-4 text-success" />
              Código
            </span>
          </div>
          <div class="examen-herramientas">
            <span class="examen-lenguaje">{nombres[props.lenguaje]}</span>
            <span class="font-mono text-[0.8125rem] text-muted-foreground">
              {props.archivo}
            </span>
            <span class="flex-1" />
            <button
              type="button"
              class="examen-icono focus-ring"
              aria-label="Volver al código inicial"
              title="Volver al código inicial"
              onClick={reiniciar}
            >
              <RotateCcwIcon aria-hidden="true" class="size-4" />
            </button>
            <button
              type="button"
              class="examen-icono focus-ring"
              aria-label={
                ampliado() ? "Mostrar el enunciado" : "Ampliar el código"
              }
              title={ampliado() ? "Mostrar el enunciado" : "Ampliar el código"}
              aria-pressed={ampliado() ? "true" : "false"}
              onClick={() => setAmpliado(!ampliado())}
            >
              <MaximizeIcon aria-hidden="true" class="size-4" />
            </button>
          </div>
          <div ref={padre} class="examen-editor">
            <pre class="examen-cargando">{codigo()}</pre>
          </div>
          <div class="examen-estado">
            <span>Guardado</span>
            <span class="flex-1" />
            <span class="tabular-nums">
              Ln {cursor()[0]}, Col {cursor()[1]}
            </span>
          </div>
        </div>

        <div
          class="examen-separador examen-separador-y focus-ring"
          role="separator"
          aria-orientation="horizontal"
          aria-label="Cambiar el alto de la consola"
          tabindex="0"
          onPointerDown={arrastrar("y")}
          onKeyDown={teclado("y")}
        >
          <span />
        </div>

        <div class="examen-panel examen-consola">
          <div class="examen-cabeza" role="tablist" aria-label="Consola">
            <button
              type="button"
              role="tab"
              aria-selected={abajo() === "salida" ? "true" : "false"}
              class={pestana(abajo() === "salida")}
              onClick={() => setAbajo("salida")}
            >
              <SquareTerminalIcon aria-hidden="true" class="size-4" />
              Salida
            </button>
            <span class="examen-divisor" aria-hidden="true" />
            <button
              type="button"
              role="tab"
              aria-selected={abajo() === "terminal" ? "true" : "false"}
              class={pestana(abajo() === "terminal")}
              onClick={() => setAbajo("terminal")}
            >
              <TerminalIcon aria-hidden="true" class="size-4" />
              Terminal
            </button>
          </div>

          <div class="examen-consola-cuerpo" role="status" aria-live="polite">
            <Show
              when={corrida()}
              fallback={
                <p class="type-body-sm text-muted-foreground">
                  Ejecuta tu programa para ver qué imprime. Ejecutar no gasta
                  envíos.
                </p>
              }
            >
              {(c) => (
                <Switch>
                  <Match when={abajo() === "terminal"}>
                    <pre class="examen-terminal">
                      <span>$ cargo run{"\n"}</span>
                      <Switch>
                        <Match when={c().r.compila === false}>
                          <span class="examen-verde">{"   Compiling"}</span>
                          {` ${props.paquete} v0.1.0\n`}
                          <For
                            each={salidaDeRustc(
                              c().codigo,
                              (c().r as Extract<Ejecucion, { compila: false }>)
                                .errores,
                            )}
                          >
                            {(l) => {
                              const m =
                                /^(\s*(?:\d+ )?\||\s*-->|\s*=)(.*)$/.exec(l);
                              return m ? (
                                <span>
                                  <span class="examen-azul">{m[1]}</span>
                                  <span
                                    class={{
                                      "examen-rojo": /^\s*\^/.test(m[2] ?? ""),
                                    }}
                                  >
                                    {m[2]}
                                  </span>
                                  {"\n"}
                                </span>
                              ) : (
                                <span
                                  class={{
                                    "examen-rojo": l.startsWith("error"),
                                  }}
                                >
                                  {l}
                                  {"\n"}
                                </span>
                              );
                            }}
                          </For>
                        </Match>
                        <Match when={c().r.compila === true}>
                          <span class="examen-verde">{"   Compiling"}</span>
                          {` ${props.paquete} v0.1.0\n`}
                          <span class="examen-verde">{"    Finished"}</span>
                          {" `dev` profile\n"}
                          <span class="examen-verde">{"     Running"}</span>
                          {` \`target/debug/${props.paquete}\`\n`}
                          <For each={(c().r as { salida: string[] }).salida}>
                            {(l) => (
                              <span class="text-foreground">
                                {l}
                                {"\n"}
                              </span>
                            )}
                          </For>
                          <Show when={(c().r as { panico?: string }).panico}>
                            {(p) => <span class="examen-rojo">{p()}</span>}
                          </Show>
                        </Match>
                        <Match when={c().r.compila === null}>
                          <span class="text-muted-foreground">
                            {(c().r as { motivo: string }).motivo}
                          </span>
                        </Match>
                      </Switch>
                    </pre>
                  </Match>
                  <Match when={c().r.compila === false}>
                    <p class="examen-veredicto text-destructive">No compila</p>
                    <ul class="examen-errores">
                      <For
                        each={
                          (
                            c().r as {
                              errores: {
                                codigo: string;
                                linea: number;
                                mensaje: string;
                              }[];
                            }
                          ).errores
                        }
                      >
                        {(e) => (
                          <li>
                            <span class="font-mono">
                              Línea {e.linea} · {e.codigo}
                            </span>{" "}
                            <span class="text-muted-foreground">
                              {e.mensaje}
                            </span>
                          </li>
                        )}
                      </For>
                    </ul>
                    <button
                      type="button"
                      class="examen-enlace focus-ring"
                      onClick={() => setAbajo("terminal")}
                    >
                      Ver lo que dice el compilador
                    </button>
                  </Match>
                  <Match when={c().r.compila === null}>
                    <p class="examen-veredicto">No se pudo ejecutar</p>
                    <p class="type-body-sm text-muted-foreground">
                      {(c().r as { motivo: string }).motivo} Ejecutar entiende
                      el Rust de esta clase: let, mut, println! y cuentas con
                      enteros.
                    </p>
                  </Match>
                  <Match when={c().r.compila === true}>
                    <div class="flex items-baseline gap-3">
                      <p
                        class={[
                          "examen-veredicto",
                          {
                            "text-success": coincide(),
                            "text-destructive": !coincide(),
                          },
                        ]}
                      >
                        {coincide() ? "Coincide" : "No coincide"}
                      </p>
                      <span class="type-caption text-muted-foreground">
                        {comparacion().filter((f) => f.bien).length} de{" "}
                        {props.salida.length} líneas iguales
                      </span>
                    </div>
                    <div class="examen-tabla" role="table">
                      <div role="row" class="examen-tabla-cabeza">
                        <span role="columnheader">Línea</span>
                        <span role="columnheader">Debe salir</span>
                        <span role="columnheader">Salió</span>
                      </div>
                      <For each={comparacion()}>
                        {(f) => (
                          <div role="row" class={{ "examen-mal": !f.bien }}>
                            <span role="cell" class="examen-n">
                              {f.n}
                            </span>
                            <span role="cell">{f.debe ?? "—"}</span>
                            <span role="cell" class="examen-salio">
                              {f.salio ?? <em>no salió</em>}
                            </span>
                          </div>
                        )}
                      </For>
                    </div>
                    <Show when={(c().r as { panico?: string }).panico}>
                      {(p) => (
                        <p class="mt-3 font-mono text-sm text-destructive">
                          {p()}
                        </p>
                      )}
                    </Show>
                  </Match>
                </Switch>
              )}
            </Show>
          </div>

          <div class="examen-acciones">
            <span class="flex-1 type-caption text-muted-foreground">
              {sinTiempo()
                ? "Se acabó el tiempo del examen."
                : `Ejecutar no gasta envíos · te quedan ${quedan()}`}
            </span>
            <button
              type="button"
              class="examen-boton focus-ring"
              onClick={correr}
            >
              <PlayIcon aria-hidden="true" class="size-3.5 fill-current" />
              Ejecutar
            </button>
            <button
              type="button"
              class="examen-boton examen-boton-enviar focus-ring"
              disabled={quedan() <= 0 || sinTiempo()}
              onClick={enviar}
            >
              <CloudUploadIcon aria-hidden="true" class="size-4" />
              Enviar
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
