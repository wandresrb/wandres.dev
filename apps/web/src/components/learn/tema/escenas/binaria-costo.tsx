/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  datosPartir,
  guionCompensa,
  guionCosto,
  guionLineal,
  medidaPartir,
  type PasoMedida,
} from "@lib/study/escenas/busqueda-costo";
import { mil } from "@lib/study/escenas/busqueda-tipos";
import {
  guionCarga,
  guionMedido,
  guionPerfil,
  medidaPerfil,
  medirCatalogo,
  tablaPerfil,
  CATALOGO,
  type Perfil,
} from "@lib/study/escenas/diccionario-ordenado";
import { Lateral } from "./comun";
import { Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";

export type CapituloMedida =
  "costo" | "lineal" | "compensa" | "medido" | "perfil" | "carga";

type Paso = PasoMedida & { perfil?: Perfil };

const GUIONES: Record<CapituloMedida, () => Paso[]> = {
  costo: guionCosto,
  lineal: guionLineal,
  compensa: guionCompensa,
  medido: guionMedido,
  perfil: guionPerfil,
  carga: guionCarga,
};

function Deslizador(props: {
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  paso: number;
  cambiar: (v: number) => void;
}) {
  return (
    <label class="flex flex-1 flex-col gap-1 type-caption">
      {props.etiqueta}
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.paso}
        value={props.valor}
        class="min-h-11 w-full"
        onInput={(e) => props.cambiar(Number(e.currentTarget.value))}
      />
    </label>
  );
}

export function EscenaMedida(props: { capitulo: CapituloMedida }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<Paso>({
    raiz: () => raiz,
    inicial: GUIONES[props.capitulo],
    tiempo: 2400,
  });
  const [potencia, setPotencia] = createSignal(6);
  const [consultas, setConsultas] = createSignal(6);
  const [altas, setAltas] = createSignal(1);
  const catalogo =
    props.capitulo === "perfil" ? medirCatalogo(CATALOGO) : undefined;

  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const mueve = () => !r.espera() && r.paso().mueve;
  const n = () => Math.round(10 ** potencia());
  const perfil = (): Perfil => ({
    consultas: Math.round(10 ** consultas()),
    altas: Math.round(10 ** altas()),
  });
  const oculto = () => Boolean(r.espera()) && r.i() === 0;
  const medida = createMemo(() => {
    if (oculto())
      return {
        ...visto().medida,
        series: visto().medida.series.map((s) => ({
          ...s,
          valores: s.valores.map(() => null),
        })),
      };
    if (mueve() && props.capitulo === "costo") return medidaPartir(n());
    if (mueve() && catalogo) return medidaPerfil(perfil(), catalogo);
    return visto().medida;
  });
  const datos = () => {
    if (mueve() && props.capitulo === "costo") return datosPartir(n());
    if (mueve() && catalogo)
      return [
        { nombre: "consultas al día", valor: mil(perfil().consultas) },
        { nombre: "altas al día", valor: mil(perfil().altas) },
      ];
    return visto().datos;
  };
  const tabla = () =>
    oculto()
      ? undefined
      : mueve() && catalogo
        ? tablaPerfil(perfil(), catalogo)
        : visto().tabla;
  const etiqueta = () => {
    const m = medida();
    const series = m.series
      .map((s) => {
        const hechos = s.valores.slice(0, m.hasta ?? s.valores.length);
        return `${s.nombre}: termina en ${hechos.at(-1) ?? "nada"}`;
      })
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  const lineas = () =>
    r.paso().codigo.map((l) => ({
      texto: l.texto,
      activa: Boolean(l.activa) && !r.espera(),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={datos()} />
      <Lienzo medida={medida} etiqueta={etiqueta} bajo={Boolean(tabla())} />
      <Show when={tabla()} keyed>
        {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
      </Show>
      <Show when={mueve()}>
        <div class="flex flex-wrap gap-3 border-t border-border pt-3">
          <Show
            when={catalogo}
            fallback={
              <Deslizador
                etiqueta={`n = ${mil(n())}`}
                valor={potencia()}
                min={1}
                max={9}
                paso={0.25}
                cambiar={setPotencia}
              />
            }
          >
            <Deslizador
              etiqueta={`Consultas al día: ${mil(perfil().consultas)}`}
              valor={consultas()}
              min={0}
              max={7}
              paso={0.25}
              cambiar={setConsultas}
            />
            <Deslizador
              etiqueta={`Altas al día: ${mil(perfil().altas)}`}
              valor={altas()}
              min={0}
              max={7}
              paso={0.25}
              cambiar={setAltas}
            />
          </Show>
        </div>
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
