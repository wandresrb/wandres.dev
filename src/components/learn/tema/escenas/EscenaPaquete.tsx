/** @jsxImportSource @solidjs/web */
import { createSignal, flush } from "solid-js";
import {
  EXPRESIONES,
  PAQUETES,
  correrExpresion,
  expandir,
  pasosDe,
  plegar,
  type Capitulo as C,
} from "@lib/study/escenas/cpp-paquetes";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C | "libre";

const OPCIONES = EXPRESIONES.map((e) => ({ id: e.id, texto: e.texto }));
const TAMANOS = PAQUETES.map((p, k) => ({
  id: String(k),
  texto: p.join(", ") || "vacío",
}));

const RETOS = [
  { id: "vacio", texto: "Haz que un paquete vacío no compile." },
  { id: "true", texto: "Con un paquete vacío, consigue `true`." },
  { id: "una", texto: "Llama a `h` una sola vez con tres argumentos." },
  { id: "resta", texto: "Con 10, 3, 2, consigue 5 y consigue 9." },
] as const;

export default function EscenaPaquete(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [id, setId] = createSignal(OPCIONES[0]!.id);
  const [tam, setTam] = createSignal("3");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const actual = () => EXPRESIONES.find((e) => e.id === id())!;
  const valores = () => PAQUETES[Number(tam())]!;
  const inicial = () =>
    props.capitulo === "libre"
      ? correrExpresion(actual(), valores())
      : pasosDe(props.capitulo).pasos;
  const t = usarTraza<FotoFichas>({ ancla: () => raiz, inicial });

  const correr = () => {
    const e = actual();
    const hechos = new Set(logrados());
    if (e.pliegue) {
      const r = plegar(e.pliegue, valores());
      if (r.error) hechos.add("vacio");
      if (r.valor === "true" && !valores().length) hechos.add("true");
      if (valores().length === 3 && r.valor === "5") hechos.add("v5");
      if (valores().length === 3 && r.valor === "9") hechos.add("v9");
      if (hechos.has("v5") && hechos.has("v9")) hechos.add("resta");
    } else if (
      expandir(e.texto, { xs: valores().map(String) }) === "g(h(10, 3, 2))"
    )
      hechos.add("una");
    setLogrados(hechos);
    t.poner(inicial(), true);
  };

  return (
    <EscenaFichas
      ref={(el) => {
        raiz = el;
      }}
      ancla={() => raiz}
      etiqueta="Un paquete y lo que genera"
      traza={t}
      codigo={() =>
        props.capitulo === "libre"
          ? [actual().texto]
          : pasosDe(props.capitulo).codigo
      }
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Expresión"
              valor={id}
              opciones={OPCIONES}
              alCambiar={(v) => {
                setId(v);
                flush();
                correr();
              }}
            />
            <Selector
              nombre="Paquete xs"
              valor={tam}
              opciones={TAMANOS}
              alCambiar={(v) => {
                setTam(v);
                flush();
                correr();
              }}
            />
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
