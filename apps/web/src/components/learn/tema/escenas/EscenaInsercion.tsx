/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarEntera,
  trazarPrueba,
  trazarVuelta,
  type PasoInsercion,
} from "@lib/study/escenas/insercion";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Tablero, codigoInsercion } from "./insercion-tablero";

export type Capitulo = "vuelta" | "entera" | "prueba";

const INICIAL: Record<Capitulo, string> = {
  vuelta: "2, 4, 5, 6, 1, 3",
  entera: "5, 2, 4, 6, 1, 3",
  prueba: "5, 2, 4, 6, 1, 3",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  vuelta: [
    { nombre: "La clave no llega al borde", texto: "1, 3, 7, 9, 4" },
    { nombre: "No se mueve nada", texto: "1, 2, 3, 4" },
  ],
  entera: [
    { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5" },
    { nombre: "Al revés", texto: "5, 4, 3, 2, 1" },
    { nombre: "Con repetidos", texto: "3, 1, 3, 2, 1" },
  ],
  prueba: [
    { nombre: "Dos valores", texto: "2, 1" },
    { nombre: "Con repetidos", texto: "4, 2, 4, 1" },
  ],
};

const TRAZAS: Record<Capitulo, (a: readonly number[]) => PasoInsercion[]> = {
  vuelta: trazarVuelta,
  entera: trazarEntera,
  prueba: trazarPrueba,
};

const CODIGO = codigoInsercion();

const LEIDO = (texto: string) =>
  leerNumeros(texto, { largoMin: 2, largoMax: 8 });

export default function EscenaInsercion(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const primero = LEIDO(INICIAL[props.capitulo]);
  const r = usarPasos(
    () => raiz,
    () => TRAZAS[props.capitulo](primero.ok ? primero.valores : [1, 2]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = LEIDO(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(TRAZAS[props.capitulo](l.valores));
  };

  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  const movidos = createMemo(
    () =>
      paso().cuentas.desplazamientos - r.pasos()[0]!.cuentas.desplazamientos,
  );
  const prefijo = () => {
    if (paso().hueco !== undefined) return "En obra";
    return paso().prefijoBien ? "Sí" : "No";
  };
  const resto = () => paso().a.length - paso().ordenados;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="i"
          valor={paso().fase === "inicio" ? "—" : String(paso().i)}
          activa={paso().fase === "vuelta"}
        />
        <Dato
          nombre="j"
          valor={
            paso().j === undefined ? "—" : String(paso().j).replace("-", "−")
          }
          activa={paso().fase === "desplaza"}
        />
        <Dato
          nombre="clave"
          valor={paso().clave === undefined ? "—" : String(paso().clave)}
          activa={paso().fase === "clave"}
        />
        <Show
          when={props.capitulo === "vuelta"}
          fallback={
            <Dato nombre="¿Parte izquierda en orden?" valor={prefijo()} />
          }
        >
          <Dato nombre="Valores corridos" valor={String(movidos())} />
        </Show>
      </div>

      <Tablero paso={paso} ancho={ancho} />

      <p class="m-0 type-caption text-muted-foreground">
        La franja dorada es la parte ordenada.{" "}
        {resto() > 0
          ? resto() === 1
            ? "El valor de su derecha sigue como llegó."
            : `Los ${resto()} valores de su derecha siguen como llegaron.`
          : "Ya no queda nada a su derecha."}
      </p>

      <Show when={props.capitulo === "entera"}>
        <TablaVueltas paso={paso} />
      </Show>

      <CampoDatos
        etiqueta="Tu array"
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

function TablaVueltas(props: { paso: () => PasoInsercion }) {
  return (
    <table class="w-full border-collapse font-mono text-[13px]">
      <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
        El array al terminar cada vuelta
      </caption>
      <thead>
        <tr class="text-left text-muted-foreground">
          <th scope="col" class="py-1 pr-2 font-normal">
            i
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            Entra
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            Array
          </th>
          <th scope="col" class="py-1 text-right font-normal">
            Corridos
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.paso().filas}>
          {(f) => (
            <tr class="border-t border-border">
              <td class="py-1 pr-2">{f.i}</td>
              <td class="py-1 pr-2">{f.inserta}</td>
              <td class="py-1 pr-2 whitespace-nowrap">
                <span class="font-semibold">
                  {f.celdas.slice(0, f.i + 1).join(" ")}
                </span>
                <span class="text-muted-foreground">
                  {" ¦ "}
                  {f.celdas.slice(f.i + 1).join(" ")}
                </span>
              </td>
              <td class="py-1 text-right">{f.desplazamientos}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
