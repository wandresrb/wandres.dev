/** @jsxImportSource @solidjs/web */
import { CheckIcon, XIcon } from "@ui/solid/icons";
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  FRASES,
  juzgarFrase,
  trazarMayor,
} from "@lib/study/escenas/invariante";
import { Lateral, usarControl } from "./comun";
import { CampoDatos } from "./alg-pasos";

const CODIGO = [
  "función mayor(a):",
  "    m ← a[0]",
  "    i ← 1",
  "    mientras i < longitud(a):  # cada llegada",
  "        si a[i] > m:",
  "            m ← a[i]",
  "        i ← i + 1",
  "    devolver m",
];

export default function EscenaFrases() {
  let raiz: HTMLDivElement | undefined;
  const [a, setA] = createSignal<readonly number[]>([3, 8, 5, 9, 2]);
  const [elegida, setElegida] = createSignal(0);
  const [error, setError] = createSignal("");
  const frase = () => FRASES[elegida()]!;
  const juicio = createMemo(() => juzgarFrase(frase(), a()));
  const sirve = () => juicio().siempre && frase().basta;

  usarControl(() => raiz, {
    siguiente: () => {
      if (elegida() >= FRASES.length - 1) return false;
      setElegida(elegida() + 1);
      return true;
    },
    anterior: () => {
      if (elegida() === 0) return false;
      setElegida(elegida() - 1);
      return true;
    },
    estado: () => ({
      i: elegida(),
      total: FRASES.length,
      sonando: false,
      bloqueada: false,
    }),
  });

  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { largoMin: 2, largoMax: 8 });
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
  };
  const lineas = () =>
    CODIGO.map((texto) => ({ texto, activa: texto.includes("cada llegada") }));

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Frases candidatas"
        class="flex flex-col gap-1.5"
      >
        <For each={FRASES}>
          {(f, k) => (
            <button
              type="button"
              aria-pressed={elegida() === k() ? "true" : "false"}
              data-activa={elegida() === k() ? "" : undefined}
              class="escena-estacion min-h-11 rounded-2xl px-4 py-2 text-left font-mono text-sm focus-ring"
              onClick={() => setElegida(k())}
            >
              {f.texto}
            </button>
          )}
        </For>
      </div>

      <ol class="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2 p-0">
        <For each={juicio().llegadas}>
          {(p, k) => {
            const vale = () => juicio().valores[k()];
            return (
              <li
                data-activa={vale() ? "" : undefined}
                class="escena-estacion flex flex-col gap-1 rounded-2xl px-3 py-2"
              >
                <span class="type-caption text-muted-foreground">
                  Llegada {p.llegada}
                </span>
                <span class="font-mono text-sm">
                  i = {p.i}, m = {p.m}
                </span>
                <span class="flex items-center gap-1 type-caption">
                  <Show
                    when={vale()}
                    fallback={
                      <XIcon
                        aria-hidden="true"
                        class="size-3.5 text-destructive"
                      />
                    }
                  >
                    <CheckIcon aria-hidden="true" class="size-3.5" />
                  </Show>
                  {vale() ? "Cierta" : "Falsa"}
                </span>
              </li>
            );
          }}
        </For>
      </ol>

      <CampoDatos
        etiqueta="Pruébala con otro array"
        inicial="3, 8, 5, 9, 2"
        accion="Evaluar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "El mayor primero", texto: "9, 3, 5" },
          { nombre: "El mayor al final", texto: "1, 3, 9" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="flex flex-col gap-2 type-body">
          <p class="m-0 font-semibold">
            {sirve() ? "Sirve como invariante." : "No sirve como invariante."}
          </p>
          <p class="m-0">{frase().porque}</p>
          <Show when={a().length && trazarMayor(a(), "correcta").at(-1)}>
            <p class="m-0 type-caption text-muted-foreground">
              Con este array:{" "}
              {juicio().siempre
                ? "cierta en todas las llegadas"
                : `falsa en ${juicio().valores.filter((v) => !v).length} de ${juicio().valores.length} llegadas`}
              .
            </p>
          </Show>
        </div>
      </Lateral>
    </div>
  );
}
