/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  igualesCruzados,
  trazarEstable,
  type Condicion,
} from "@lib/study/escenas/insercion";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Tablero, codigoInsercion } from "./insercion-tablero";

const NOMBRES = ["Ana", "Beto", "Caro", "Dani", "Eva", "Fabi", "Gus", "Hugo"];
const INICIAL = "7, 5, 7, 3, 5";

const leer = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 99, largoMin: 2, largoMax: 7 });

export default function EscenaEstable() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [condicion, setCondicion] = createSignal<Condicion>(">");
  const inicio = leer(INICIAL);
  const [notas, setNotas] = createSignal(inicio.ok ? inicio.valores : [1, 1]);
  const r = usarPasos(
    () => raiz,
    () => trazarEstable(notas(), ">"),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const elegir = (c: Condicion) => {
    setCondicion(c);
    r.cargar(trazarEstable(notas(), c));
  };
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setNotas(l.valores);
    r.cargar(trazarEstable(l.valores, condicion()));
  };
  const cruces = () => igualesCruzados(paso());
  const lineas = () =>
    codigoInsercion(condicion()).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const veredicto = () => {
    if (paso().fase !== "fin") return undefined;
    return cruces() === 0
      ? "Con la misma nota, siguen en orden alfabético: nadie se cruzó."
      : `Las notas quedaron en orden, pero ${cruces() === 1 ? "un par de compañeros se cruzó" : `${cruces()} pares de compañeros se cruzaron`}: con la misma nota, ya no van en orden alfabético.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span class="type-caption text-muted-foreground">Condición:</span>
        <button
          type="button"
          aria-pressed={condicion() === ">" ? "true" : "false"}
          class={condicion() === ">" ? PRINCIPAL : BOTON}
          onClick={() => elegir(">")}
        >
          a[j] &gt; clave
        </button>
        <button
          type="button"
          aria-pressed={condicion() === "≥" ? "true" : "false"}
          class={condicion() === "≥" ? PRINCIPAL : BOTON}
          onClick={() => elegir("≥")}
        >
          a[j] ≥ clave
        </button>
      </div>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="clave"
          valor={
            paso().clave === undefined || paso().idClave === undefined
              ? "—"
              : `${NOMBRES[paso().idClave!]}, ${paso().clave}`
          }
        />
        <Dato
          nombre="Compañeros cruzados"
          valor={String(cruces())}
          activa={cruces() > 0}
        />
      </div>

      <Tablero paso={paso} ancho={ancho} rotulo={(id) => NOMBRES[id] ?? ""} />

      <Show when={veredicto()}>
        <p class="m-0 type-body font-semibold">{veredicto()}</p>
      </Show>

      <CampoDatos
        etiqueta="Las notas, en el orden de la lista"
        inicial={INICIAL}
        accion="Ordenar por nota"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Todos con 5", texto: "5, 5, 5, 5" },
          { nombre: "Sin empates", texto: "8, 3, 6, 1" },
        ]}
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
