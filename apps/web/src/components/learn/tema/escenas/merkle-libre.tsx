/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { Bancada } from "@lib/study/escenas/merkle-libre";
import type { PasoM } from "@lib/study/escenas/merkle-foto";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { ArbolHash } from "./merkle-arbol";
import { usarAngosto } from "./segmento-tablero";

const RETOS = [
  { id: "romper", texto: "Cambia un trozo y haz que la raíz no coincida." },
  {
    id: "volver",
    texto: "Devuélvelo a su texto y recupera la raíz publicada.",
  },
  { id: "probar", texto: "Verifica un trozo con su prueba de inclusión." },
  { id: "falso", texto: "Activa el error y mira rechazada una prueba." },
  {
    id: "publicar",
    texto: "Cambia un trozo, publica la raíz nueva y haz que su prueba pase.",
  },
] as const;

const CAMPO =
  "min-h-11 w-28 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  let b = new Bancada();
  const [texto, setTexto] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [falso, setFalso] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let alterado = false;
  let republicada = false;
  const r = usarRecorrido<PasoM>({
    raiz: () => raiz,
    inicial: () => [
      b.apertura(
        "Los trozos son tuyos. Toca uno para elegirlo, escribe otro texto y mira qué pasa con la raíz.",
      ),
    ],
    libre: true,
    tiempo: 800,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const foto = () => r.paso().foto ?? b.apertura("").foto!;
  const escribir = () => {
    const t = texto().trim();
    if (!t || t.length > 6) return void setAviso("Escribe de 1 a 6 letras.");
    if (t === b.trozos[b.elegido])
      return void setAviso("El trozo ya dice eso.");
    setAviso("");
    r.agregar(b.escribir(t));
    setTexto("");
    if (!b.coincide) {
      lograr("romper");
      alterado = true;
    } else if (alterado) lograr("volver");
  };
  const probar = () => {
    const { pasos, ok } = b.probar(falso());
    r.agregar(pasos);
    if (ok) lograr("probar");
    if (!ok && falso()) lograr("falso");
    if (ok && republicada) lograr("publicar");
  };
  const publicar = () => {
    r.agregar([b.publicar()]);
    if (alterado) republicada = true;
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <ArbolHash
        foto={foto}
        angosto={angosto}
        tocarTrozo={(k) => {
          setTexto(b.trozos[k]!);
          r.agregar([b.elegir(k)]);
        }}
      />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            escribir();
          }}
        >
          <label class="flex flex-col gap-1 type-caption">
            Texto del trozo
            <input
              class={CAMPO}
              value={texto()}
              autocomplete="off"
              maxlength={6}
              placeholder="sal"
              onInput={(e) => setTexto(e.currentTarget.value)}
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Escribir
          </button>
          <button type="button" class={BOTON} onClick={probar}>
            Probar el trozo
          </button>
          <button type="button" class={BOTON} onClick={publicar}>
            Publicar la raíz
          </button>
        </form>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={falso()}
            onChange={(e) => setFalso(e.currentTarget.checked)}
          />
          Un hermano falso en la prueba (el error)
        </label>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir
          recorrido={r}
          reiniciar={() => {
            b = new Bancada();
            alterado = false;
            republicada = false;
            r.poner([b.apertura("Trozos nuevos. Son tuyos.")]);
          }}
        />
      </Lateral>
    </div>
  );
}
