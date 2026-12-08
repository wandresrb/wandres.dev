/** @jsxImportSource @solidjs/web */
import { For, Show, createUniqueId } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  debugDe,
  mensajes,
  parseEntero,
  rangoDe,
  type TipoEntero,
} from "@lib/study/escenas/rust-parse-entero";
import "./ProbarParse.css";

const tipos: TipoEntero[] = ["u8", "u32", "i32"];

function explicar(texto: string, tipo: TipoEntero) {
  const r = parseEntero(texto, tipo);
  const { min, max } = rangoDe(tipo);
  if (r.ok) return `Es un número y cabe en ${tipo}, que va de ${min} a ${max}.`;
  if (r.motivo === "Empty")
    return "El texto está vacío: no hay nada que convertir.";
  if (r.motivo === "PosOverflow")
    return `Es demasiado grande para ${tipo}: el máximo es ${max}.`;
  if (r.motivo === "NegOverflow")
    return `Es demasiado pequeño para ${tipo}: el mínimo es ${min}.`;
  const letras = [...texto];
  if (letras[0] === "-" && min === 0n)
    return `${tipo} no tiene números negativos: el signo menos no vale.`;
  const desde = letras[0] === "+" || letras[0] === "-" ? 1 : 0;
  if (letras.length === desde) return "Después del signo no hay ninguna cifra.";
  const raro = letras.slice(desde).find((c) => c < "0" || c > "9") ?? "";
  const nombre = raro === " " ? "un espacio" : `«${raro}»`;
  return `Hay algo que no es una cifra: ${nombre}. Solo valen las cifras del 0 al 9 y, al principio, un signo.`;
}

const literal = (texto: string) =>
  `"${texto.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

export default function ProbarParse(props: {
  inicial: string;
  ejemplos: string[];
}) {
  const [texto, setTexto] = createSignal(props.inicial);
  const [tipo, setTipo] = createSignal<TipoEntero>("u32");
  const resultado = createMemo(() => parseEntero(texto(), tipo()));
  const mensaje = createMemo(() => {
    const r = resultado();
    return r.ok ? undefined : mensajes[r.motivo];
  });
  const grupo = createUniqueId();

  return (
    <figure class="probar-parse not-prose">
      <div class="probar-parse-controles">
        <label class="probar-parse-campo">
          <span class="probar-parse-rotulo">El texto que llega</span>
          <input
            type="text"
            value={texto()}
            onInput={(e) => setTexto(e.currentTarget.value)}
            spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
            class="probar-parse-entrada focus-ring"
          />
        </label>
        <fieldset class="probar-parse-tipos">
          <legend class="probar-parse-rotulo">Convertir a</legend>
          <div class="probar-parse-opciones">
            <For each={tipos}>
              {(t) => (
                <label class="probar-parse-opcion">
                  <input
                    type="radio"
                    name={grupo}
                    value={t}
                    checked={tipo() === t}
                    onChange={() => setTipo(t)}
                  />
                  <span>{t}</span>
                </label>
              )}
            </For>
          </div>
        </fieldset>
      </div>
      <div class="probar-parse-ejemplos">
        <span class="probar-parse-rotulo">Prueba con</span>
        <For each={props.ejemplos}>
          {(e) => (
            <button
              type="button"
              class="probar-parse-ejemplo focus-ring"
              aria-pressed={texto() === e ? "true" : "false"}
              onClick={() => setTexto(e)}
            >
              {e === "" ? "vacío" : literal(e)}
            </button>
          )}
        </For>
      </div>
      <output
        class="probar-parse-salida"
        data-ok={resultado().ok ? "" : undefined}
        aria-live="polite"
      >
        <code class="probar-parse-llamada">
          {literal(texto())}.parse::&lt;{tipo()}&gt;()
        </code>
        <code class="probar-parse-valor">{debugDe(resultado())}</code>
        <Show when={mensaje()}>
          {(m) => (
            <span class="probar-parse-mensaje">
              <span class="probar-parse-rotulo">Impreso con {"{error}"}</span>
              <code>{m()}</code>
            </span>
          )}
        </Show>
        <span class="probar-parse-explica">{explicar(texto(), tipo())}</span>
      </output>
    </figure>
  );
}
