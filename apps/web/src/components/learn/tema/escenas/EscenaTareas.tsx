/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { aTexto, leerMochila } from "@lib/study/escenas/mochila";
import {
  TAREAS,
  VIAJE,
  leerTareas,
  textoTareas,
  trazarCanjeTareas,
  trazarParecidos,
  trazarTareas,
  type Bloque,
  type PasoTorres,
} from "@lib/study/escenas/voraces";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { CLASE_RAIZ, NOTA, Torres } from "./voraces-partes";

export type Capitulo = "tareas" | "canje" | "viaje";

type Linea = { texto: string; claves?: readonly string[] };

const CODIGOS: Record<Capitulo, Linea[]> = {
  tareas: [
    { texto: "función cuantas(tareas, horas):" },
    { texto: "    ordenar tareas por duración", claves: ["inicio"] },
    { texto: "    usadas ← 0", claves: ["inicio"] },
    { texto: "    para cada t en ese orden:", claves: ["mete"] },
    { texto: "        si usadas + t ≤ horas:", claves: ["mete"] },
    { texto: "            usadas ← usadas + t", claves: ["mete"] },
    { texto: "    devolver cuántas entraron", claves: ["fin"] },
  ],
  canje: [
    { texto: "S ← otra solución", claves: ["inicio"] },
    { texto: "mientras S deje fuera una tarea más corta:", claves: ["cambia"] },
    { texto: "    cambiar la más larga de S por esa", claves: ["cambia"] },
    { texto: "agregar a S las que quepan", claves: ["agrega"] },
    { texto: "devolver S", claves: ["fin"] },
  ],
  viaje: [
    { texto: "para cada regla:", claves: ["inicio"] },
    { texto: "    ordenar objetos según la regla", claves: ["regla"] },
    { texto: "    meter enteros los que quepan", claves: ["regla"] },
    {
      texto: "comparar con la tabla de la mochila",
      claves: ["duda", "exacta"],
    },
    { texto: "si se pudieran partir:", claves: ["parte"] },
    { texto: "    llenar lo que sobra con un trozo", claves: ["parte"] },
  ],
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  tareas: [
    { nombre: "Ocho horas", texto: "8: 6, 1, 3, 2" },
    { nombre: "Todas iguales", texto: "9: 3, 3, 3, 3" },
  ],
  canje: [
    { nombre: "Ocho horas", texto: "8: 6, 1, 3, 2" },
    { nombre: "Doce horas", texto: "12: 9, 2, 5, 4, 1" },
  ],
  viaje: [
    { nombre: "Tres objetos", texto: "7: 5 10, 4 7, 3 6" },
    { nombre: "Aquí acierta", texto: "6: 3 9, 3 9, 4 5" },
  ],
};

const ETIQUETAS: Record<Capitulo, string> = {
  tareas: "Horas, dos puntos, y la duración de cada tarea",
  canje: "Horas, dos puntos, y la duración de cada tarea",
  viaje: "Capacidad, dos puntos, y peso y valor de cada objeto",
};

const INICIAL: Record<Capitulo, string> = {
  tareas: textoTareas(TAREAS),
  canje: textoTareas(TAREAS),
  viaje: aTexto(VIAJE),
};

function trazar(c: Capitulo, texto: string) {
  if (c === "viaje") {
    const l = leerMochila(texto);
    return l.ok
      ? ({ ok: true, pasos: trazarParecidos(l.entrada) } as const)
      : l;
  }
  const l = leerTareas(texto);
  if (!l.ok) return l;
  const pasos =
    c === "tareas" ? trazarTareas(l.tareas) : trazarCanjeTareas(l.tareas);
  return { ok: true, pasos } as const;
}

function mejorPie(paso: PasoTorres) {
  const valores = paso.torres
    .map((t) => t.pie)
    .filter((p) => p !== "·")
    .sort((a, b) => Number(b.replace(",", ".")) - Number(a.replace(",", ".")));
  return valores[0] ?? "·";
}

const usadas = (bloques: readonly Bloque[]) =>
  bloques.reduce((s, b) => s + b.alto, 0);

export default function EscenaTareas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const viaje = props.capitulo === "viaje";
  const [error, setError] = createSignal("");
  const primero = trazar(props.capitulo, INICIAL[props.capitulo]);
  const r = usarPasos<PasoTorres>(
    () => raiz,
    () => (primero.ok ? primero.pasos : []),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const todos = createMemo(() => {
    const porTorre = new Map<string, Map<string, Bloque>>();
    for (const p of r.pasos())
      for (const t of p.torres) {
        const m = porTorre.get(t.id) ?? new Map<string, Bloque>();
        for (const b of t.bloques) if (!m.has(b.clave)) m.set(b.clave, b);
        porTorre.set(t.id, m);
      }
    return new Map(
      [...porTorre].map(([id, m]) => [id, [...m.values()]] as const),
    );
  });
  const enviar = (texto: string) => {
    const l = trazar(props.capitulo, texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(l.pasos);
  };
  const lineas = () =>
    CODIGOS[props.capitulo].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.claves?.includes(paso().linea) ?? false),
    }));
  const unidad = viaje ? "kilos" : "horas";

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Show
        when={!viaje}
        fallback={
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato nombre="Capacidad" valor={`${paso().tope} kilos`} />
            <Dato
              nombre="El mayor valor hasta ahora"
              valor={mejorPie(paso())}
            />
          </div>
        }
      >
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato
            nombre={`${paso().torres[0]!.nombre}: horas`}
            valor={`${usadas(paso().torres[0]!.bloques)} de ${paso().tope}`}
            activa={paso().linea === "cambia"}
          />
          <Dato
            nombre={`${paso().torres[1]!.nombre}: horas`}
            valor={`${usadas(paso().torres[1]!.bloques)} de ${paso().tope}`}
          />
        </div>
      </Show>

      <Torres
        torres={() => paso().torres}
        todos={(id) => todos().get(id) ?? []}
        tope={() => paso().tope}
        unidad={unidad}
        lienzo={lienzo}
        etiqueta={() =>
          paso()
            .torres.map((t) => `${t.nombre}: ${t.pie}`)
            .join(". ")
        }
      />

      <p class={NOTA}>
        {viaje
          ? "La altura de cada bloque es su peso y el número, su valor. Debajo, el valor total. Un bloque con borde de trazos es un objeto partido."
          : "La altura de cada bloque son sus horas. Debajo, las tareas terminadas."}
      </p>

      <CampoDatos
        etiqueta={ETIQUETAS[props.capitulo]}
        inicial={INICIAL[props.capitulo]}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[props.capitulo]}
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
