/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal } from "solid-js";
import {
  responderAdversario,
  valorDestapado,
  type Destape,
} from "@lib/study/escenas/costo-total";
import { BOTON, DISCRETO, Lateral, PRINCIPAL } from "./comun";
import { Dato, usarSinPasos } from "./alg-pasos";

const N = 8;

const CODIGO = [
  "función mayor(a):",
  "    m ← a[0]",
  "    para cada v en a:   # mira todos",
  "        si v > m:",
  "            m ← v",
  "    devolver m",
];

type Final =
  { acierta: true } | { acierta: false; celda: number; valor: number };

export default function EscenaMiraTodo() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const [destapes, setDestapes] = createSignal<readonly Destape[]>([]);
  const [final, setFinal] = createSignal<Final>();
  const [derrotas, setDerrotas] = createSignal(0);

  const valorDe = (c: number) => destapes().find((d) => d.celda === c)?.valor;
  const mayor = () =>
    destapes().length ? Math.max(...destapes().map((d) => d.valor)) : undefined;
  const abrir = (c: number) => {
    if (final() || valorDe(c) !== undefined) return;
    setDestapes([
      ...destapes(),
      { celda: c, valor: valorDestapado(destapes().length + 1) },
    ]);
  };
  const responder = () => {
    const m = mayor();
    if (m === undefined) return;
    const f = responderAdversario(destapes(), N, m);
    if (!f.acierta) setDerrotas(derrotas() + 1);
    setFinal(f);
  };
  const otra = () => {
    setDestapes([]);
    setFinal(undefined);
  };
  const relato = () => {
    const f = final();
    if (!f)
      return "Hay 8 valores tapados. Destapa los que quieras y di cuál es el mayor. Intenta mirar menos de 8.";
    if (f.acierta)
      return `Acertaste con ${mayor()}, y tuviste que mirar los ${N}. No hay atajo: cualquier algoritmo necesita mirar los n valores.`;
    return `Respondiste ${mayor()} y no miraste la posición ${f.celda}: ahí había un ${f.valor}. Ningún algoritmo puede saber lo que no miró.`;
  };

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Valores mirados"
          valor={`${destapes().length} de ${N}`}
          activa
        />
        <Dato
          nombre="El mayor que has visto"
          valor={mayor()?.toString() ?? "·"}
        />
        <Dato nombre="Veces que perdiste" valor={String(derrotas())} />
      </div>

      <div
        role="group"
        aria-label="Valores tapados"
        class="grid grid-cols-4 gap-2 sm:grid-cols-8"
      >
        <For each={Array.from({ length: N }, (_, c) => c)}>
          {(c) => {
            const f = () => final();
            const trampa = () => {
              const x = f();
              return x && !x.acierta && x.celda === c ? x.valor : undefined;
            };
            const texto = () => valorDe(c) ?? trampa();
            return (
              <button
                type="button"
                disabled={Boolean(f()) || valorDe(c) !== undefined}
                aria-label={
                  texto() === undefined
                    ? `Destapar la posición ${c}`
                    : `Posición ${c}: ${texto()}`
                }
                data-foco={trampa() !== undefined ? "" : undefined}
                class={[
                  "escena-estacion flex min-h-20 items-center sm:min-h-36 justify-center rounded-2xl font-mono text-2xl font-semibold focus-ring",
                  trampa() !== undefined
                    ? "text-gold"
                    : texto() === undefined
                      ? "text-muted-foreground"
                      : "",
                ]}
                onClick={() => abrir(c)}
              >
                {texto() ?? "?"}
              </button>
            );
          }}
        </For>
      </div>

      <div class="flex flex-wrap gap-2">
        <Show
          when={final()}
          fallback={
            <button
              type="button"
              class={PRINCIPAL}
              disabled={mayor() === undefined}
              onClick={responder}
            >
              {mayor() === undefined
                ? "Destapa al menos uno"
                : `Responder: el mayor es ${mayor()}`}
            </button>
          }
        >
          <button type="button" class={BOTON} onClick={otra}>
            Jugar otra vez
          </button>
        </Show>
        <Show when={!final() && destapes().length > 0}>
          <button type="button" class={DISCRETO} onClick={otra}>
            Empezar de nuevo
          </button>
        </Show>
      </div>

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO.map((texto) => ({
            texto,
            activa: texto.includes("mira todos"),
          }))
        }
      >
        <p aria-live="polite" class="m-0 min-h-16 type-body">
          {relato()}
        </p>
      </Lateral>
    </div>
  );
}
