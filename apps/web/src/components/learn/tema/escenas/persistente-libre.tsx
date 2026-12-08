/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { NodoFoto, PasoP } from "@lib/study/escenas/persistente-foto";
import {
  Laboratorio,
  type Resultado,
} from "@lib/study/escenas/persistente-libre";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Arbol } from "./persistente-arbol";
import { usarAngosto } from "./segmento-tablero";

const RETOS = [
  { id: "dos", texto: "Crea una versión copiando solo 2 nodos." },
  { id: "tres", texto: "Consigue un nodo que alcancen 3 versiones o más." },
  { id: "libres", texto: "Suelta una versión y libera 3 nodos o más." },
  { id: "volver", texto: "Vuelve a una versión vieja y crea otra desde ella." },
  {
    id: "romper",
    texto: "Activa el error y cambia una versión vieja sin querer.",
  },
] as const;

const CAMPO =
  "min-h-11 w-20 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  let lab = new Laboratorio();
  const [clave, setClave] = createSignal("");
  const [valor, setValor] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [enSitio, setEnSitio] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [etiquetas, setEtiquetas] = createSignal(lab.etiquetas);
  let volvio = false;
  const r = usarRecorrido<PasoP>({
    raiz: () => raiz,
    inicial: () => [
      lab.apertura(
        "El árbol es tuyo. Toca un nodo para elegir su cuenta, escribe un saldo y cámbialo. Las etiquetas de abajo te dejan volver a una versión o soltarla.",
      ),
    ],
    libre: true,
    tiempo: 900,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const foto = () => r.paso().foto ?? lab.apertura("").foto!;
  const leer = () => {
    const c = Number(clave());
    const v = Number(valor());
    const bien = (t: string, x: number) =>
      t.trim() !== "" && Number.isInteger(x) && x >= 0 && x <= 999;
    if (!bien(clave(), c) || !bien(valor(), v) || c > 99) {
      setAviso("Escribe una cuenta de 0 a 99 y un saldo de 0 a 999.");
      return undefined;
    }
    setAviso("");
    return [c, v] as const;
  };
  const aplicar = (res: Resultado) => {
    if (res.aviso) return void setAviso(res.aviso);
    setAviso("");
    setEtiquetas(lab.etiquetas);
    r.agregar(res.pasos);
    if (res.copiados === 2) lograr("dos");
    if (lab.maxCompartido >= 3) lograr("tres");
    if ((res.liberados ?? 0) >= 3) lograr("libres");
    if (volvio && res.copiados) lograr("volver");
    if (res.corrompidas) lograr("romper");
  };
  const cambiar = () => {
    const p = leer();
    if (!p) return;
    aplicar(enSitio() ? lab.escribirEnSitio(...p) : lab.cambiar(...p));
  };
  const insertar = () => {
    const p = leer();
    if (p) aplicar(lab.insertar(...p));
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Arbol
        foto={foto}
        angosto={angosto}
        verVersiones
        tocarNodo={(n: NodoFoto) => {
          setClave(String(n.clave));
          setValor(String(n.valor));
        }}
      />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            cambiar();
          }}
        >
          <label class="flex flex-col gap-1 type-caption">
            Cuenta
            <input
              class={CAMPO}
              value={clave()}
              inputmode="numeric"
              autocomplete="off"
              maxlength={2}
              placeholder="6"
              onInput={(e) => setClave(e.currentTarget.value)}
            />
          </label>
          <label class="flex flex-col gap-1 type-caption">
            Saldo
            <input
              class={CAMPO}
              value={valor()}
              inputmode="numeric"
              autocomplete="off"
              maxlength={3}
              placeholder="20"
              onInput={(e) => setValor(e.currentTarget.value)}
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Cambiar
          </button>
          <button type="button" class={BOTON} onClick={insertar}>
            Insertar
          </button>
        </form>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
        <div class="flex flex-col gap-2">
          <For each={etiquetas()}>
            {(v) => (
              <div class="flex flex-wrap items-center gap-2 type-body-sm">
                <span class="w-8 font-mono font-semibold">{v}</span>
                <button
                  type="button"
                  class={BOTON}
                  onClick={() => {
                    volvio = true;
                    aplicar(lab.irA(v));
                  }}
                >
                  Volver aquí
                </button>
                <button
                  type="button"
                  class={BOTON}
                  onClick={() => aplicar(lab.soltar(v))}
                >
                  Soltar
                </button>
              </div>
            )}
          </For>
        </div>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={enSitio()}
            onChange={(e) => setEnSitio(e.currentTarget.checked)}
          />
          Escribir en sitio al cambiar (el error)
        </label>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir
          recorrido={r}
          reiniciar={() => {
            lab = new Laboratorio();
            setEtiquetas(lab.etiquetas);
            volvio = false;
            r.poner([lab.apertura("Árbol nuevo. Es tuyo.")]);
          }}
        />
      </Lateral>
    </div>
  );
}
