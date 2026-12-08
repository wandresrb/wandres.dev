/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_SOMBRA,
  probarAcceso,
  type CapituloSombra,
} from "@lib/study/escenas/cpp-sombra";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloSombra | "libre";

const TAMANOS = ["3", "8", "12", "20"].map((id) => ({
  id,
  texto: `${id} bytes`,
}));
const OFFSETS = [0, 4, 8, 12, 16, 20, 24].map((n) => ({
  id: String(n),
  texto: `byte ${n}`,
}));
const ANCHOS = [
  { id: "1", texto: "1 byte" },
  { id: "4", texto: "4 bytes" },
];
const ESTADOS = [
  { id: "vivo", texto: "vivo" },
  { id: "libre", texto: "liberado" },
] as const;

const RETOS = [
  { id: "parcial", texto: "Lee sin error en un grupo parcial." },
  { id: "borde", texto: "Haz saltar un grupo parcial." },
  { id: "roja", texto: "Cae en una zona roja." },
  { id: "liberada", texto: "Lee un bloque liberado." },
] as const;

export default function EscenaSombra(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [tam, setTam] = createSignal("12");
  const [offset, setOffset] = createSignal("8");
  const [ancho, setAncho] = createSignal("4");
  const [estado, setEstado] = createSignal<"vivo" | "libre">("vivo");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () =>
    probarAcceso({
      tam: Number(tam()),
      vivo: estado() === "vivo",
      offset: Number(offset()),
      t: Number(ancho()),
    });
  const inicial = () =>
    props.capitulo === "libre"
      ? prueba().pasos
      : CAPITULOS_SOMBRA[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const correr = () => {
    const p = prueba();
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="La memoria sombra de AddressSanitizer"
      traza={t}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Bloque"
              valor={tam}
              opciones={TAMANOS}
              alCambiar={setTam}
            />
            <Selector
              nombre="Estado"
              valor={estado}
              opciones={ESTADOS}
              alCambiar={setEstado}
            />
            <Selector
              nombre="Lee en"
              valor={offset}
              opciones={OFFSETS}
              alCambiar={setOffset}
            />
            <Selector
              nombre="Tamaño"
              valor={ancho}
              opciones={ANCHOS}
              alCambiar={setAncho}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Acceder
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
