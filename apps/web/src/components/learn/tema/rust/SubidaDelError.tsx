/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import CodigoEnLinea from "../CodigoEnLinea";
import { BOTON, reducido, usarControl } from "../escenas/comun";
import "./SubidaDelError.css";

interface Funcion {
  nombre: string;
  devuelve: string;
  lineas: string[];
}

interface Momento {
  lineas: Record<string, number>;
  en: string;
  terminadas?: string[];
  saltadas?: [string, number][];
  valor?: { texto: string; ok: boolean };
  salida?: string;
  texto: string;
}

interface Escenario {
  nombre: string;
  cambios?: Record<string, string[]>;
  momentos: Momento[];
}

export default function SubidaDelError(props: {
  funciones: Funcion[];
  escenarios: Escenario[];
}) {
  const [e, setE] = createSignal(0);
  const [m, setM] = createSignal(0);
  let raiz: HTMLDivElement | undefined;
  let anterior: { funcion: number; linea: number } | undefined;

  const escenario = () => props.escenarios[e()]!;
  const momento = () => escenario().momentos[m()]!;
  const total = () => escenario().momentos.length;
  const lineasDe = (f: Funcion) => escenario().cambios?.[f.nombre] ?? f.lineas;

  const estadoDe = (nombre: string) => {
    const mo = momento();
    if (mo.terminadas?.includes(nombre)) return "termino";
    if (nombre in mo.lineas) return "activa";
    return "espera";
  };

  const saltada = (nombre: string, i: number) =>
    momento().saltadas?.some(([f, l]) => f === nombre && l === i) ?? false;

  const destinoValor = createMemo(() => {
    const mo = momento();
    if (!mo.valor) return undefined;
    return {
      funcion: props.funciones.findIndex((f) => f.nombre === mo.en),
      linea: mo.lineas[mo.en] ?? 0,
    };
  });

  const ir = (k: number) => setM(Math.max(0, Math.min(total() - 1, k)));
  const elegir = (k: number) => {
    anterior = undefined;
    setE(k);
    setM(0);
  };

  createEffect(
    () => [e(), m()] as const,
    () => {
      const destino = destinoValor();
      const ficha = raiz?.querySelector<HTMLElement>("[data-valor]");
      if (ficha && destino && !reducido()) {
        const subio =
          anterior !== undefined && destino.funcion < anterior.funcion;
        gsap.fromTo(
          ficha,
          { y: subio ? 56 : 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: subio ? 0.6 : 0.35,
            ease: "power3.out",
          },
        );
      }
      anterior = destino;
    },
  );

  const aLaVista = () => {
    const caja = raiz?.getBoundingClientRect();
    if (!caja || (caja.top > 0 && caja.top < innerHeight * 0.5)) return;
    scrollBy({
      top: caja.top - 88,
      behavior: reducido() ? "auto" : "smooth",
    });
  };

  usarControl(() => raiz, {
    siguiente: () => {
      if (m() >= total() - 1) return false;
      ir(m() + 1);
      aLaVista();
      return true;
    },
    anterior: () => {
      if (m() <= 0) return false;
      ir(m() - 1);
      aLaVista();
      return true;
    },
    estado: () => ({
      i: m(),
      total: total(),
      sonando: false,
      bloqueada: false,
    }),
  });

  return (
    <div ref={raiz} class="subida not-prose">
      <div class="subida-escenarios" role="group" aria-label="Qué texto llega">
        <For each={props.escenarios}>
          {(esc, k) => (
            <button
              type="button"
              class="subida-escenario focus-ring"
              aria-pressed={e() === k() ? "true" : "false"}
              onClick={() => elegir(k())}
            >
              {esc.nombre}
            </button>
          )}
        </For>
      </div>
      <div class="subida-relato">
        <p class="subida-cuenta">
          {m() + 1} de {total()}
        </p>
        <p class="subida-texto" aria-live="polite">
          <CodigoEnLinea texto={momento().texto} />
        </p>
        <div class="subida-botones">
          <button
            type="button"
            class={BOTON}
            disabled={m() === 0}
            onClick={() => ir(m() - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            class={BOTON}
            disabled={m() === total() - 1}
            onClick={() => ir(m() + 1)}
          >
            Siguiente
          </button>
        </div>
      </div>
      <ol
        class="subida-pila"
        aria-label="Las funciones, de quien llama a quien es llamada"
      >
        <For keyed={false} each={props.funciones}>
          {(f, i) => (
            <li class="subida-marco" data-estado={estadoDe(f().nombre)}>
              <p class="subida-cabeza">
                <span class="subida-nombre">{f().nombre}</span>
                <span class="subida-devuelve">{f().devuelve}</span>
                <span class="subida-estado">
                  {estadoDe(f().nombre) === "termino"
                    ? "terminó"
                    : estadoDe(f().nombre) === "espera"
                      ? "no la han llamado"
                      : momento().en === f().nombre
                        ? "corriendo"
                        : "esperando"}
                </span>
              </p>
              <ol class="subida-codigo">
                <For keyed={false} each={lineasDe(f())}>
                  {(linea, j) => (
                    <li
                      class="subida-linea"
                      data-actual={
                        momento().lineas[f().nombre] === j
                          ? momento().en === f().nombre
                            ? "foco"
                            : "espera"
                          : undefined
                      }
                      data-saltada={saltada(f().nombre, j) ? "" : undefined}
                    >
                      <code>{linea()}</code>
                      <Show
                        when={
                          momento().valor &&
                          destinoValor()?.funcion === i &&
                          destinoValor()?.linea === j
                        }
                      >
                        <span
                          class="subida-valor"
                          data-valor
                          data-ok={momento().valor?.ok ? "" : undefined}
                        >
                          {momento().valor?.texto}
                        </span>
                      </Show>
                    </li>
                  )}
                </For>
              </ol>
            </li>
          )}
        </For>
      </ol>
      <Show when={momento().salida}>
        <p class="subida-salida">
          <span>Salida</span>
          <code>{momento().salida}</code>
        </p>
      </Show>
    </div>
  );
}
