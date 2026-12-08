/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { Lsm } from "@lib/study/escenas/lsm";
import { fotoLsm, lineas, type PasoLsm } from "@lib/study/escenas/lsm-foto";
import {
  BORRAR,
  ESCRIBIR,
  MEZCLAR,
  pasosLeer,
} from "@lib/study/escenas/lsm-guiones";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { ContadorDisco, usarAngosto } from "./btree-disco";
import { TableroLsm } from "./lsm-tablero";

const RETOS = [
  {
    id: "versiones",
    texto: "Deja una clave con tres versiones en el disco a la vez.",
  },
  { id: "tres", texto: "Haz que una lectura abra 3 archivos." },
  {
    id: "limpio",
    texto: "Compacta hasta que no quede ninguna lápida en el disco.",
  },
  {
    id: "zombi",
    texto: "Con el error activado, haz que una clave borrada resucite.",
  },
] as const;

const MAX_TABLAS = 4;
const CLAVES = /^[a-h]$/;

const CAMPO =
  "min-h-11 w-20 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  let lsm = new Lsm(3);
  const borradas = new Set<string>();
  const [clave, setClave] = createSignal("");
  const [valor, setValor] = createSignal("");
  const [error, setError] = createSignal(false);
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const paso = (
    texto: string,
    codigo: readonly string[] = ESCRIBIR,
  ): PasoLsm => ({
    texto,
    foto: fotoLsm(lsm),
    codigo: lineas(codigo),
    datos: [
      { nombre: "en SSTables", valor: String(lsm.ocupadas) },
      { nombre: "archivos", valor: String(lsm.tablas.length) },
    ],
  });
  const r = usarRecorrido<PasoLsm>({
    raiz: () => raiz,
    inicial: () => [
      paso(
        "El almacén es tuyo. Escribe una clave de la a a la h, y un valor del 1 al 9. Caben 3 en la memtable, y al llenarse se vuelca sola.",
      ),
    ],
    libre: true,
    tiempo: 900,
  });
  const angosto = usarAngosto(() => raiz);
  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const foto = () => r.paso().foto ?? fotoLsm(lsm);

  const leerClave = () => {
    const k = clave().trim().toLowerCase();
    if (!CLAVES.test(k)) {
      setAviso("Escribe una clave de la a a la h.");
      return undefined;
    }
    setAviso("");
    return k;
  };
  const tras = () => {
    for (const k of "abcdefgh") {
      const veces = lsm.tablas.filter((t) =>
        t.entradas.some((e) => e.clave === k),
      ).length;
      if (veces >= 3) lograr("versiones");
    }
    if (lsm.llena) {
      if (lsm.tablas.length >= MAX_TABLAS)
        setAviso("La memtable está llena y no caben más archivos: compacta.");
      else {
        const t = lsm.volcar();
        r.agregar([
          paso(`La memtable se llenó y se volcó a la SSTable ${t.id}.`),
        ]);
      }
    }
  };
  const poner = () => {
    const k = leerClave();
    const v = Number(valor());
    if (!k) return;
    if (!Number.isInteger(v) || v < 1 || v > 9)
      return void setAviso("Escribe un valor del 1 al 9.");
    if (lsm.llena)
      return void setAviso("Compacta antes de seguir escribiendo.");
    lsm.poner(k, v);
    borradas.delete(k);
    r.agregar([paso(`Escribes ${k}=${v}.`)]);
    tras();
  };
  const borrar = () => {
    const k = leerClave();
    if (!k) return;
    if (lsm.llena)
      return void setAviso("Compacta antes de seguir escribiendo.");
    lsm.borrar(k);
    borradas.add(k);
    r.agregar([paso(`Borras ${k}: se escribe una lápida.`, BORRAR)]);
    tras();
  };
  const leer = () => {
    const k = leerClave();
    if (!k) return;
    const antes = lsm.lecturas;
    const res = lsm.leer(k);
    if (lsm.lecturas - antes >= 3) lograr("tres");
    if (res.valor !== null && borradas.has(k)) lograr("zombi");
    lsm.lecturas = antes;
    r.agregar(pasosLeer(lsm, k, false, false));
  };
  const volcar = () => {
    if (!lsm.memtable.length)
      return void setAviso("La memtable está vacía: no hay nada que volcar.");
    if (lsm.tablas.length >= MAX_TABLAS)
      return void setAviso("Ya hay 4 archivos: compacta primero.");
    const t = lsm.volcar();
    setAviso("");
    r.agregar([paso(`Volcaste a la SSTable ${t.id}.`)]);
  };
  const compactar = () => {
    const c = lsm.compactar();
    if (!c) return void setAviso("Hacen falta dos archivos para compactar.");
    setAviso("");
    r.agregar([
      paso(
        `Dos archivos se funden en la SSTable ${c.tabla.id}: ${c.nueva.entradas.length + c.vieja.entradas.length} entradas pasan a ${c.tabla.entradas.length}.`,
        MEZCLAR,
      ),
    ]);
    const lapidas = lsm.tablas.some((t) =>
      t.entradas.some((e) => e.valor === null),
    );
    if (lsm.tablas.length && !lapidas) lograr("limpio");
  };
  const reiniciar = () => {
    lsm = new Lsm(3);
    lsm.lapidaTemprana = error();
    borradas.clear();
    setAviso("");
    r.poner([paso("Almacén vacío.")]);
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={r.paso().contador}>
        {(k) => <ContadorDisco valor={k().valor} rotulo={k().rotulo} />}
      </Show>
      <Datos datos={r.paso().datos ?? []} />
      <TableroLsm foto={foto} angosto={angosto} />
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <form
          class="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            poner();
          }}
        >
          <label class="flex flex-col gap-1 type-caption">
            Clave
            <input
              class={CAMPO}
              maxlength={1}
              autocomplete="off"
              value={clave()}
              onInput={(e) => setClave(e.currentTarget.value)}
            />
          </label>
          <label class="flex flex-col gap-1 type-caption">
            Valor
            <input
              class={CAMPO}
              inputmode="numeric"
              maxlength={1}
              autocomplete="off"
              value={valor()}
              onInput={(e) => setValor(e.currentTarget.value)}
            />
          </label>
          <button type="submit" class={PRINCIPAL}>
            Escribir
          </button>
          <button type="button" class={BOTON} onClick={borrar}>
            Borrar
          </button>
          <button type="button" class={BOTON} onClick={leer}>
            Leer
          </button>
        </form>
        <div class="flex flex-wrap gap-2">
          <button type="button" class={BOTON} onClick={volcar}>
            Volcar
          </button>
          <button type="button" class={BOTON} onClick={compactar}>
            Compactar
          </button>
        </div>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={error()}
            onChange={(e) => {
              setError(e.currentTarget.checked);
              lsm.lapidaTemprana = e.currentTarget.checked;
            }}
          />
          Error: tirar la lápida en cualquier compactación
        </label>
        <Show when={aviso()}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {aviso()}
          </p>
        </Show>
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} reiniciar={reiniciar} />
        <Retos retos={RETOS} logrados={logrados()} />
      </Lateral>
    </div>
  );
}
