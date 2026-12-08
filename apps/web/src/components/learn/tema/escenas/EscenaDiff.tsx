/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  fmt,
  trazarDosFilas,
  trazarEmpates,
  trazarPrueba,
  trazarSubida,
  type PasoEdicion,
} from "@lib/study/escenas/distancia-de-edicion";
import { leerPalabras } from "@lib/study/escenas/programacion-dinamica";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import {
  Alineacion,
  LEYENDA,
  Rejilla,
  usarGeometria,
  type Flecha,
} from "./edicion-partes";
import { lineasDe } from "./rec-partes";

export type Capitulo = "empates" | "subir" | "prueba" | "filas";

const LETRAS = 7;

const TRAZAR: Record<Capitulo, (a: string, b: string) => PasoEdicion[]> = {
  empates: trazarEmpates,
  subir: trazarSubida,
  prueba: trazarPrueba,
  filas: trazarDosFilas,
};

const INICIAL: Record<Capitulo, string> = {
  empates: "ramo, mora",
  subir: "casa, asas",
  prueba: "casa, asas",
  filas: "casa, asas",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  empates: [
    { nombre: "sol, luna", texto: "sol, luna" },
    { nombre: "casa, asas", texto: "casa, asas" },
  ],
  subir: [
    { nombre: "marco, arco", texto: "marco, arco" },
    { nombre: "cantar, encanto", texto: "cantar, encanto" },
  ],
  prueba: [
    { nombre: "gato, pato", texto: "gato, pato" },
    { nombre: "sol, luna", texto: "sol, luna" },
  ],
  filas: [{ nombre: "cantar, encanto", texto: "cantar, encanto" }],
};

type Linea = { texto: string; clave?: string };

const CODIGO: Record<Capitulo, Linea[]> = {
  empates: [
    { texto: "función un_diff(a, b, d):" },
    { texto: "    i ← n" },
    { texto: "    j ← m" },
    { texto: "    mientras i > 0 o j > 0:" },
    {
      texto: "        elegir un caso que justifique d[i][j]",
      clave: "elige",
    },
    { texto: "        agregar su operación", clave: "fin" },
    { texto: "        moverse a la celda de ese caso", clave: "fin" },
  ],
  subir: [
    { texto: "función diff(a, b, d):" },
    { texto: "    i ← longitud(a)", clave: "inicio" },
    { texto: "    j ← longitud(b)", clave: "inicio" },
    { texto: "    ops ← lista vacía", clave: "inicio" },
    { texto: "    mientras i > 0 o j > 0:" },
    {
      texto:
        "        si i > 0 y j > 0 y a[i − 1] = b[j − 1] y d[i][j] = d[i − 1][j − 1]:",
    },
    {
      texto: "            agregar copiar a[i − 1]; i ← i − 1; j ← j − 1",
      clave: "copiar",
    },
    {
      texto: "        si no, si i > 0 y j > 0 y d[i][j] = d[i − 1][j − 1] + 1:",
    },
    {
      texto:
        "            agregar sustituir a[i − 1] por b[j − 1]; i ← i − 1; j ← j − 1",
      clave: "sustituir",
    },
    { texto: "        si no, si i > 0 y d[i][j] = d[i − 1][j] + 1:" },
    {
      texto: "            agregar borrar a[i − 1]; i ← i − 1",
      clave: "borrar",
    },
    { texto: "        si no:" },
    {
      texto: "            agregar insertar b[j − 1]; j ← j − 1",
      clave: "insertar",
    },
    { texto: "    invertir ops", clave: "invertir" },
    { texto: "    devolver ops", clave: "invertir" },
  ],
  prueba: [
    { texto: "d[i][j] ← menor(" },
    {
      texto: "    d[i − 1][j − 1] + costo,  # copiar o sustituir",
      clave: "diagonal",
    },
    { texto: "    d[i − 1][j] + 1,  # borrar", clave: "borrar" },
    { texto: "    d[i][j − 1] + 1)  # insertar", clave: "insertar" },
  ],
  filas: [
    { texto: "función distancia_corta(a, b):" },
    { texto: "    m ← longitud(b)" },
    { texto: "    previa ← array con 0, 1, 2, …, m", clave: "inicio" },
    { texto: "    para i desde 1 hasta longitud(a):" },
    { texto: "        actual ← array de m + 1 ceros", clave: "fila" },
    { texto: "        actual[0] ← i", clave: "fila" },
    { texto: "        para j desde 1 hasta m:" },
    { texto: "            si a[i − 1] = b[j − 1]:" },
    { texto: "                costo ← 0" },
    { texto: "            si no:" },
    { texto: "                costo ← 1" },
    {
      texto:
        "            actual[j] ← menor(previa[j − 1] + costo, previa[j] + 1, actual[j − 1] + 1)",
      clave: "fila",
    },
    { texto: "        previa ← actual", clave: "fila" },
    { texto: "    devolver previa[m]", clave: "fin" },
  ],
};

export default function EscenaDiff(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const capitulo = props.capitulo;
  const trazar = TRAZAR[capitulo];
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoEdicion>(
    () => raiz,
    () => {
      const [a, b] = INICIAL[capitulo].split(", ");
      return trazar(a!, b!);
    },
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const n = () => paso().a.length;
  const m = () => paso().b.length;
  const geo = usarGeometria(
    ancho,
    () => n() + 1,
    () => m() + 1,
  );
  const enviar = (t: string) => {
    const l = leerPalabras(t, 2, LETRAS);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.palabras[0]!, l.palabras[1]!));
  };
  const flechas = (): Flecha[] => {
    const p = paso();
    if (p.aristas) return p.aristas.map(([de, hasta]) => ({ de, hasta }));
    const celda = p.celda;
    if (!celda || !p.casos) return [];
    return p.casos.map((c) => ({ de: c.de, hasta: celda }));
  };
  const borrada = (i: number) =>
    paso().linea === "subir" && (paso().perdidas?.includes(i) ?? false);
  const filas = capitulo === "filas";
  const lineas = () => {
    const p = paso();
    if (capitulo !== "prueba")
      return lineasDe(CODIGO[capitulo], p.linea, oculto());
    const op = p.columnas.at(-1)?.op;
    const clave = op === "copiar" || op === "sustituir" ? "diagonal" : op;
    const todas = p.linea === "cota" || p.linea === "real";
    return CODIGO.prueba.map((l) => ({
      texto: l.texto,
      activa:
        !oculto() &&
        l.clave !== undefined &&
        p.linea !== "todo" &&
        (todas || l.clave === clave),
    }));
  };
  const total = () => (n() + 1) * (m() + 1);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={!filas}
          fallback={
            <>
              <Dato
                nombre="Filas guardadas"
                valor={`${Math.min(2, n() + 1)} de ${n() + 1}`}
                activa
              />
              <Dato
                nombre="Celdas guardadas"
                valor={`${Math.min(2, n() + 1) * (m() + 1)} de ${total()}`}
              />
              <Dato nombre="Solo la distancia" valor="O(m)" />
              <Dato nombre="También el diff" valor="O(n · m)" />
            </>
          }
        >
          <Show when={capitulo === "empates"}>
            <Dato
              nombre="Caminos óptimos"
              valor={String(paso().caminos ?? "·")}
              activa
            />
          </Show>
          <Dato
            nombre={capitulo === "prueba" ? "Cuesta el plan" : "Han costado"}
            valor={oculto() ? "?" : fmt(paso().costo)}
            activa={paso().linea === "invertir"}
          />
          <Dato
            nombre="Distancia"
            valor={fmt((paso().t[n()]?.[m()] as number | undefined) ?? 0)}
          />
        </Show>
      </div>

      <Rejilla
        a={() => paso().a}
        b={() => paso().b}
        t={() => paso().t}
        geo={geo}
        celda={() => paso().celda}
        camino={() => paso().camino}
        flechas={flechas}
        mala={(i) => borrada(i)}
        etiqueta={() =>
          `Tabla de ${paso().a} contra ${paso().b}. El camino dibujado pasa por ${paso().camino.length} celdas.`
        }
      />

      <Show when={!filas}>
        <Alineacion
          a={() => paso().a}
          b={() => paso().b}
          columnas={() => paso().columnas}
          largo={() => paso().largo || 1}
          lienzo={geo.lienzo}
          derecha={capitulo === "subir"}
          resto={() => paso().resto}
          foco={() =>
            paso().linea === "ultima" ? paso().columnas.length - 1 : undefined
          }
        />
        <p class="m-0 type-caption text-muted-foreground whitespace-pre-wrap">
          {LEYENDA}
        </p>
      </Show>

      <Show when={filas}>
        <p class="m-0 type-caption text-muted-foreground">
          Las filas en blanco ya no están en memoria.
        </p>
      </Show>

      <CampoDatos
        etiqueta={`Tus dos palabras, hasta ${LETRAS} letras cada una`}
        inicial={INICIAL[capitulo]}
        accion="Recorrer"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[capitulo]}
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
