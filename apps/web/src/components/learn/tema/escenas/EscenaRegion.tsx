/** @jsxImportSource @solidjs/web */
import { Show, createEffect, onCleanup } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { gsap } from "gsap";
import {
  OBJETIVO_ENTRANTE,
  TALLER,
  dec,
  escribir,
  esquinasDe,
  etiqueta,
  evaluar,
  expresion,
  leerPlan,
  leerPrograma,
  leerRestricciones,
  num,
  poligonoDe,
  rectasDe,
  resolver,
  tocar,
  trazarDeslizar,
  trazarEntrante,
  trazarEnteros,
  trazarEsquinas,
  trazarPlan,
  trazarRecorte,
  trazarSimplex,
  ventanaDe,
  type Nodo,
  type Par,
  type PasoCamino,
  type Programa,
  type Restriccion,
} from "@lib/study/escenas/programacion-lineal";
import { BOTON, Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarPasos } from "./alg-pasos";
import {
  Control,
  Nota,
  Plano,
  RAIZ,
  conNombres,
  type MarcaPlano,
  type RectaPlano,
  type VistaPlano,
} from "./region-partes";

export type Capitulo =
  | "plan"
  | "recortar"
  | "deslizar"
  | "esquinas"
  | "simplex"
  | "entrante"
  | "enteros";

const TEXTO_RESTRICCIONES = "6x + 4y ≤ 24; x + 2y ≤ 6";
const TEXTO_TALLER = `5x + 4y; ${TEXTO_RESTRICCIONES}`;
const ETIQUETA_PROGRAMA = "Qué maximizar; restricciones";
const NOMBRES = ["mesas", "sillas"] as const;

const nombres = (p: Programa | readonly Restriccion[]) => {
  const rs = "restricciones" in p ? p.restricciones : p;
  return rs.some((r) => r.nombre) ? NOMBRES : undefined;
};

const enPar = (n: Nodo): Par => [num(n.x), num(n.y)];

function lineas<F>(
  codigo: readonly { texto: string; fases?: readonly F[] }[],
  fase: () => F,
  callada: () => boolean,
) {
  return () =>
    codigo.map((l) => ({
      texto: l.texto,
      activa: !callada() && (l.fases?.includes(fase()) ?? false),
    }));
}

function usarPrograma(
  alCargar: (p: Programa) => void,
  inicial: Programa = TALLER,
) {
  const [programa, setPrograma] = createSignal<Programa>(inicial);
  const [error, setError] = createSignal("");
  const enviar = (texto: string) => {
    const l = leerPrograma(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    const p = {
      ...l.programa,
      restricciones: conNombres(l.programa.restricciones),
    };
    setPrograma(p);
    alCargar(p);
  };
  return { programa, error, enviar };
}

function CapPlan() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarPlan(TALLER),
  );
  const paso = r.paso;
  const [x, setX] = createSignal(paso().x);
  const [y, setY] = createSignal(paso().y);
  const [libre, setLibre] = createSignal(false);
  const [intentos, setIntentos] = createSignal<MarcaPlano[]>([]);
  const e = createMemo(() => evaluar(TALLER, x(), y()));
  const [mejor, setMejor] = createSignal<number>();

  const anotar = () => {
    const hecho = e();
    const ya = intentos().some((m) => m.x === x() && m.y === y());
    if (hecho.factible) setMejor(Math.max(mejor() ?? 0, hecho.ganancia));
    if (ya) return;
    setIntentos([
      ...intentos(),
      { x: x(), y: y(), tipo: hecho.factible ? "tenue" : "fuera" },
    ]);
  };
  createEffect(
    () => paso(),
    (p) => {
      setX(p.x);
      setY(p.y);
      setLibre(false);
    },
  );
  createEffect(
    () => [x(), y(), r.espera()] as const,
    () => {
      if (!r.espera()) anotar();
    },
  );
  const mover = (fx: () => void) => {
    fx();
    setLibre(true);
  };
  const [tablas, horas] = [() => e().usos[0]!, () => e().usos[1]!];
  const oculto = () => Boolean(r.espera());
  const relato = () =>
    libre() ? { texto: leerPlan(TALLER, x(), y()) } : paso();

  const vista = (): VistaPlano => ({
    ventana: { x: 7, y: 7 },
    nombres: NOMBRES,
    marcas: intentos(),
    viajero: { x: x(), y: y(), roto: !oculto() && !e().factible },
  });
  const activa = () => {
    if (oculto()) return "ninguna";
    if (!tablas().cumple) return "tablas";
    if (!horas().cumple) return "horas";
    return "bien";
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Tablas, hay 24"
          valor={oculto() ? "?" : dec(tablas().usado)}
          activa={activa() === "tablas"}
        />
        <Dato
          nombre="Horas, hay 6"
          valor={oculto() ? "?" : dec(horas().usado)}
          activa={activa() === "horas"}
        />
        <Dato
          nombre="Ganancia"
          valor={oculto() || !e().factible ? "—" : dec(e().ganancia)}
        />
        <Dato
          nombre="Tu mejor plan"
          valor={mejor() === undefined ? "—" : dec(mejor()!)}
        />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `Plano de mesas y sillas. Plan actual: ${dec(x())} mesas y ${dec(y())} sillas.`
        }
      />

      <div class="flex flex-wrap gap-x-6 gap-y-1">
        <Control
          nombre="x, mesas"
          min={0}
          max={6}
          paso={0.5}
          valor={x}
          texto={() => dec(x())}
          alCambiar={(v) => mover(() => setX(v))}
        />
        <Control
          nombre="y, sillas"
          min={0}
          max={6}
          paso={0.5}
          valor={y}
          texto={() => dec(y())}
          alCambiar={(v) => mover(() => setY(v))}
        />
      </div>

      <Lateral
        ancla={() => raiz}
        codigo={() =>
          [
            { texto: "función se_puede(x, y):" },
            { texto: "    tablas ← 6x + 4y", si: "bien" },
            { texto: "    horas ← x + 2y", si: "bien" },
            { texto: "    si tablas > 24: devolver no", si: "tablas" },
            { texto: "    si horas > 6: devolver no", si: "horas" },
            { texto: "    devolver sí", si: "bien" },
          ].map((l) => ({ texto: l.texto, activa: l.si === activa() }))
        }
      >
        <Relato
          paso={relato}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const CODIGO_RECORTE: {
  texto: string;
  fases?: readonly ("cuadrante" | "recta" | "corte" | "fin")[];
}[] = [
  { texto: "función región(restricciones):" },
  { texto: "    R ← todo x ≥ 0, y ≥ 0", fases: ["cuadrante"] },
  { texto: "    para cada restricción:", fases: ["recta"] },
  { texto: "        dibujar su recta", fases: ["recta"] },
  { texto: "        probar un punto", fases: ["corte"] },
  { texto: "        R ← R sin el lado que no cumple", fases: ["corte"] },
  { texto: "    devolver R", fases: ["fin"] },
];

function CapRecortar() {
  let raiz: HTMLDivElement | undefined;
  const [rs, setRs] = createSignal<readonly Restriccion[]>(
    TALLER.restricciones,
  );
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRecorte(TALLER.restricciones),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerRestricciones(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    const con = conNombres(l.restricciones);
    setRs(con);
    r.cargar(trazarRecorte(con));
  };
  const ventana = createMemo(() => ventanaDe(rs()));
  const vista = (): VistaPlano => {
    const p = paso();
    const dibujadas: RectaPlano[] = rs()
      .slice(0, p.nueva === undefined ? p.aplicadas : p.nueva + 1)
      .map((rec, i) => ({
        r: rec,
        estado: i === p.nueva ? "activa" : "normal",
      }));
    return {
      ventana: ventana(),
      nombres: nombres(rs()),
      poligono: p.poligono,
      quitado: p.quitado,
      rectas: dibujadas,
      marcas: p.prueba
        ? [
            {
              x: p.prueba[0],
              y: p.prueba[1],
              tipo: "vecina",
              etiqueta: `(${p.prueba[0]}, ${p.prueba[1]})`,
            },
          ]
        : [],
    };
  };
  const estado = () => {
    const p = paso();
    if (p.vacia) return "Vacía";
    return p.abierta ? "Abierta" : "Cerrada";
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Restricciones puestas"
          valor={`${paso().aplicadas} de ${rs().length}`}
          activa={paso().fase === "corte"}
        />
        <Dato nombre="Esquinas" valor={String(paso().esquinas)} />
        <Dato nombre="La región" valor={estado()} />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `Región con ${paso().aplicadas} restricciones y ${paso().esquinas} esquinas. ${estado()}.`
        }
      />

      <CampoDatos
        etiqueta="Tus restricciones, separadas por punto y coma"
        inicial={TEXTO_RESTRICCIONES}
        accion="Recortar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Cinco lados", texto: "x ≤ 4; y ≤ 3; x + y ≤ 6" },
          { nombre: "Sin cerrar", texto: "x − y ≤ 2; y ≥ 1" },
          { nombre: "Imposible", texto: "x + y ≤ 2; x + y ≥ 5" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={lineas(
          CODIGO_RECORTE,
          () => paso().fase,
          () => Boolean(r.espera()),
        )}
      >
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

function CapDeslizar() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarDeslizar(TALLER),
  );
  const paso = r.paso;
  const d = usarPrograma((p) => r.cargar(trazarDeslizar(p)));
  const [z, setZ] = createSignal(paso().z);
  const [libre, setLibre] = createSignal(false);
  const seguir = { z: paso().z };

  createEffect(
    () => paso(),
    (p) => {
      setLibre(false);
      gsap.killTweensOf(seguir);
      if (reducido()) {
        setZ(p.z);
        seguir.z = p.z;
        return;
      }
      seguir.z = z();
      gsap.to(seguir, {
        z: p.z,
        duration: 0.6,
        ease: "power2.inOut",
        onUpdate: () => setZ(seguir.z),
      });
    },
    { defer: true },
  );
  onCleanup(() => gsap.killTweensOf(seguir));

  const paraslider = (v: number) => {
    gsap.killTweensOf(seguir);
    const o = paso().zOptimo;
    const cerca = (paso().zMax - paso().zMin) / 60;
    setZ(o !== undefined && Math.abs(v - o) < cerca ? o : v);
    setLibre(true);
  };

  const prog = d.programa;
  const ventana = createMemo(() => ventanaDe(prog().restricciones));
  const poligono = createMemo(() =>
    poligonoDe(prog().restricciones, ventana()),
  );
  const esquinas = createMemo(() => esquinasDe(prog()));
  const contacto = createMemo(() => tocar(poligono(), prog().objetivo, z()));
  const formula = () => expresion(prog().objetivo[0], prog().objetivo[1]);
  const estadoContacto = () => {
    const c = contacto();
    if (c.length === 0) return "Ninguno";
    if (c.length === 1) return "Un punto";
    return Math.hypot(c[0]![0] - c[1]![0], c[0]![1] - c[1]![1]) < 1e-6
      ? "Un punto"
      : "Un tramo";
  };
  const relato = () => {
    if (!libre()) return paso();
    const n = estadoContacto();
    return {
      texto:
        n === "Ninguno"
          ? `Con ${dec(z())} la recta ya no toca la región: ningún plan gana eso.`
          : n === "Un punto"
            ? `Con ${dec(z())} solo un plan lo logra.`
            : `Con ${dec(z())} varios planes lo logran: todo el tramo dorado.`,
    };
  };

  const vista = (): VistaPlano => ({
    ventana: ventana(),
    nombres: nombres(prog()),
    poligono: poligono(),
    rectas: prog().restricciones.map((rec) => ({ r: rec, estado: "tenue" })),
    objetivo: {
      o: prog().objetivo,
      z: z(),
      texto: `${formula()} = ${dec(z())}`,
    },
    marcas: esquinas().map((e): MarcaPlano => {
      const esUltimo =
        paso().fase === "ultimo" &&
        !libre() &&
        comparaValor(num(e.valor), paso().z);
      return {
        x: num(e.x),
        y: num(e.y),
        tipo: esUltimo ? "foco" : "base",
        etiqueta: etiqueta(e),
      };
    }),
  });

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre={formula()} valor={dec(z())} activa />
        <Dato nombre="Planes que lo logran" valor={estadoContacto()} />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `Región con la recta ${formula()} = ${dec(z())}. Contacto: ${estadoContacto()}.`
        }
      />

      <Show when={paso().fase !== "vacia"}>
        <Control
          nombre="Ganancia"
          min={paso().zMin}
          max={paso().zMax}
          paso={(paso().zMax - paso().zMin) / 200}
          valor={z}
          texto={() => dec(z())}
          alCambiar={paraslider}
        />
      </Show>

      <CampoDatos
        etiqueta={ETIQUETA_PROGRAMA}
        inicial={TEXTO_TALLER}
        accion="Deslizar"
        error={d.error}
        alEnviar={d.enviar}
        ejemplos={[
          { nombre: "Más sillas", texto: `x + 4y; ${TEXTO_RESTRICCIONES}` },
          { nombre: "Empate", texto: `3x + 6y; ${TEXTO_RESTRICCIONES}` },
          { nombre: "Sin techo", texto: "x + y; x − y ≤ 2" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const f = paso().fase;
          return [
            { texto: "z ← un valor que la región alcance", activa: false },
            {
              texto: "mientras la recta de z toque la región:",
              activa: f === "sube",
            },
            { texto: "    subir z", activa: f === "sube" || f === "pasa" },
            { texto: "devolver el último z que tocó", activa: f === "ultimo" },
          ];
        }}
      >
        <Relato
          paso={relato}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const comparaValor = (a: number, b: number) => Math.abs(a - b) < 1e-9;

const CODIGO_ESQUINAS: {
  texto: string;
  fases?: readonly string[];
}[] = [
  { texto: "función maximo_por_esquinas(c, restricciones):" },
  { texto: "    mejor ← nada", fases: ["inicio"] },
  { texto: "    para cada par de rectas:", fases: ["cruce"] },
  {
    texto: "        p ← donde se cruzan, si se cruzan",
    fases: ["paralelas", "cruce"],
  },
  {
    texto: "        si p cumple todas las restricciones:",
    fases: ["fuera", "dentro"],
  },
  {
    texto: "            si mejor es nada o valor(c, p) > mejor:",
    fases: ["dentro"],
  },
  { texto: "                mejor ← valor(c, p)", fases: ["mejora"] },
  { texto: "    devolver mejor", fases: ["fin"] },
];

function CapEsquinas() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarEsquinas(TALLER),
  );
  const paso = r.paso;
  const d = usarPrograma((p) => r.cargar(trazarEsquinas(p)));
  const prog = d.programa;
  const ventana = createMemo(() => ventanaDe(prog().restricciones));
  const poligono = createMemo(() =>
    poligonoDe(prog().restricciones, ventana()),
  );
  const rectas = createMemo(() => rectasDe(prog().restricciones));
  const totalPares = () => (rectas().length * (rectas().length - 1)) / 2;

  const vista = (): VistaPlano => {
    const p = paso();
    const { x: X, y: Y } = ventana();
    const adentro = (a: number, b: number) =>
      a >= 0 && b >= 0 && a <= X && b <= Y;
    const marcas: MarcaPlano[] = p.vistos
      .filter((v) => adentro(num(v.punto.x), num(v.punto.y)))
      .map((v) => ({
        x: num(v.punto.x),
        y: num(v.punto.y),
        tipo: !v.dentro
          ? "fuera"
          : p.mejor && etiqueta(p.mejor.punto) === etiqueta(v.punto)
            ? "foco"
            : "base",
        etiqueta: etiqueta(v.punto),
        detalle: v.dentro ? `vale ${escribir(v.valor)}` : undefined,
      }));
    if (p.fase === "cruce" && p.punto)
      marcas.push({ x: num(p.punto.x), y: num(p.punto.y), tipo: "vecina" });
    return {
      ventana: ventana(),
      nombres: nombres(prog()),
      poligono: poligono(),
      rectas: prog().restricciones.map((rec, i) => ({
        r: rec,
        estado: p.par?.includes(i + 2) ? "activa" : "tenue",
      })),
      marcas,
    };
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Pares" valor={`${paso().pares} de ${totalPares()}`} />
        <Dato nombre="Comprobaciones" valor={String(paso().comprobaciones)} />
        <Dato
          nombre="Mejor"
          valor={paso().mejor ? escribir(paso().mejor!.valor) : "nada"}
          activa={paso().fase === "mejora"}
        />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `Cruces probados: ${paso().vistos.length}. Mejor valor: ${paso().mejor ? escribir(paso().mejor!.valor) : "ninguno"}.`
        }
      />

      <CampoDatos
        etiqueta={ETIQUETA_PROGRAMA}
        inicial={TEXTO_TALLER}
        accion="Probar esquinas"
        error={d.error}
        alEnviar={d.enviar}
        ejemplos={[
          {
            nombre: "Tres restricciones",
            texto: "3x + 2y; x ≤ 4; y ≤ 3; x + y ≤ 6",
          },
          { nombre: "Paralelas", texto: "x + y; x + y ≤ 4; x + y ≤ 6" },
          { nombre: "Región abierta", texto: "x + y; x − y ≤ 2" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={lineas<string>(
          CODIGO_ESQUINAS,
          () => paso().fase,
          () => Boolean(r.espera()),
        )}
      >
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

const CODIGO_CAMINO: {
  texto: string;
  fases?: readonly PasoCamino["fase"][];
}[] = [
  { texto: "función símplex(c, restricciones):" },
  { texto: "    p ← una esquina de la región", fases: ["inicio"] },
  { texto: "    repetir:" },
  { texto: "        q ← la vecina de p con más valor", fases: ["mira"] },
  { texto: "        si valor(c, q) ≤ valor(c, p):", fases: ["mira"] },
  { texto: "            devolver p", fases: ["para", "segmento"] },
  { texto: "        p ← q", fases: ["camina"] },
];

function marcasCamino(
  p: PasoCamino,
  oculto: boolean,
  alElegir: (k: number) => void,
): MarcaPlano[] {
  return p.nodos.map((n, k) => {
    const vecina = p.vecinas.includes(k);
    const visitada = p.camino.includes(k);
    const mostrar = (vecina && !oculto) || visitada || k === p.segmento;
    return {
      x: num(n.x),
      y: num(n.y),
      tipo: k === p.segmento ? "foco" : vecina ? "vecina" : "base",
      etiqueta: n.etiqueta,
      detalle: mostrar ? `vale ${escribir(n.valor)}` : undefined,
      alTocar: () => alElegir(k),
      aria: `Empezar en ${n.etiqueta}`,
    };
  });
}

function CapSimplex() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarSimplex(TALLER),
  );
  const paso = r.paso;
  const d = usarPrograma((p) => r.cargar(trazarSimplex(p)));
  const prog = d.programa;
  const ventana = createMemo(() => ventanaDe(prog().restricciones));
  const poligono = createMemo(() =>
    poligonoDe(prog().restricciones, ventana()),
  );
  const elegir = (k: number) => r.cargar(trazarSimplex(prog(), k));
  const actual = () => paso().nodos[paso().actual];

  const vista = (): VistaPlano => {
    const p = paso();
    const n = actual();
    return {
      ventana: ventana(),
      nombres: nombres(prog()),
      poligono: poligono(),
      rectas: prog().restricciones.map((rec) => ({ r: rec, estado: "tenue" })),
      camino: p.camino.map((k) => enPar(p.nodos[k]!)),
      marcas: marcasCamino(p, Boolean(r.espera()), elegir),
      ...(n ? { viajero: { x: num(n.x), y: num(n.y) } } : {}),
    };
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Esquina" valor={actual()?.etiqueta ?? "ninguna"} />
        <Dato
          nombre={expresion(prog().objetivo[0], prog().objetivo[1])}
          valor={actual() ? escribir(actual()!.valor) : "—"}
          activa={paso().fase === "camina"}
        />
        <Dato
          nombre="Visitadas"
          valor={`${paso().camino.length} de ${paso().nodos.length}`}
        />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `La región con ${paso().nodos.length} esquinas. El recorrido está en ${actual()?.etiqueta ?? "ninguna"}.`
        }
      />
      <Nota>Toca una esquina para empezar desde ahí.</Nota>

      <CampoDatos
        etiqueta={ETIQUETA_PROGRAMA}
        inicial={TEXTO_TALLER}
        accion="Caminar"
        error={d.error}
        alEnviar={d.enviar}
        ejemplos={[
          {
            nombre: "Más esquinas",
            texto: "2x + 5y; x ≤ 4; y ≤ 3; x + y ≤ 6; x + 2y ≤ 8",
          },
          { nombre: "Sin (0, 0)", texto: "x + y; x + y ≤ 4; x ≥ 1" },
          { nombre: "Sin techo", texto: "x + y; x − y ≤ 2" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={lineas(
          CODIGO_CAMINO,
          () => paso().fase,
          () => Boolean(r.espera()),
        )}
      >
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

function CapEntrante() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarEntrante(true),
  );
  const paso = r.paso;
  const [conEntrante, setConEntrante] = createSignal(true);
  const elegir = (k: number) => r.cargar(trazarEntrante(conEntrante(), k));
  const alternar = () => {
    const nuevo = !conEntrante();
    setConEntrante(nuevo);
    r.cargar(trazarEntrante(nuevo));
  };
  const actual = () => paso().nodos[paso().actual]!;
  const formula = expresion(OBJETIVO_ENTRANTE[0], OBJETIVO_ENTRANTE[1]);

  const vista = (): VistaPlano => {
    const p = paso();
    const destino = p.segmento === undefined ? undefined : p.nodos[p.segmento];
    return {
      ventana: { x: 7, y: 6 },
      poligono: p.poligono,
      camino: p.camino.map((k) => enPar(p.nodos[k]!)),
      viajero: { x: num(actual().x), y: num(actual().y) },
      marcas: marcasCamino(p, Boolean(r.espera()), elegir),
      ...(destino ? { trazo: { de: enPar(actual()), a: enPar(destino) } } : {}),
    };
  };

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Esquina" valor={actual().etiqueta} />
        <Dato
          nombre={formula}
          valor={escribir(actual().valor)}
          activa={paso().fase === "camina"}
        />
        <Dato
          nombre="El punto medio del atajo"
          valor={
            paso().mitadDentro === undefined
              ? "—"
              : paso().mitadDentro
                ? "Dentro"
                : "Fuera"
          }
        />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `Figura ${conEntrante() ? "con entrante" : "sin entrante"}. El recorrido está en ${actual().etiqueta} y vale ${escribir(actual().valor)}.`
        }
      />
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" class={BOTON} onClick={alternar}>
          {conEntrante() ? "Rellenar el entrante" : "Volver a abrirlo"}
        </button>
        <Nota>Toca una esquina para empezar desde ahí.</Nota>
      </div>

      <Lateral
        ancla={() => raiz}
        codigo={lineas(
          CODIGO_CAMINO,
          () => paso().fase,
          () => Boolean(r.espera()),
        )}
      >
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

function CapEnteros() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarEnteros(TALLER),
  );
  const paso = r.paso;
  const d = usarPrograma((p) => r.cargar(trazarEnteros(p)));
  const prog = d.programa;
  const ventana = createMemo(() => ventanaDe(prog().restricciones));
  const poligono = createMemo(() =>
    poligonoDe(prog().restricciones, ventana()),
  );
  const rejilla = createMemo(() => {
    const { x, y } = ventana();
    if (x > 20 || y > 20) return [];
    const puntos: Par[] = [];
    for (let i = 0; i <= x; i++)
      for (let j = 0; j <= y; j++)
        if (evaluar(prog(), i, j).factible) puntos.push([i, j]);
    return puntos;
  });
  const lineal = () => {
    const o = resolver(prog());
    return o.estado === "optimo" ? escribir(o.valor) : "—";
  };

  const vista = (): VistaPlano => ({
    ventana: ventana(),
    nombres: nombres(prog()),
    poligono: poligono(),
    rectas: prog().restricciones.map((rec) => ({ r: rec, estado: "tenue" })),
    rejilla: rejilla(),
    marcas: paso().marcas.map((m): MarcaPlano => {
      const fuera = !evaluar(prog(), m.x, m.y).factible;
      return {
        x: m.x,
        y: m.y,
        tipo: m.tipo === "lineal" ? "foco" : fuera ? "fuera" : "base",
        etiqueta: m.etiqueta,
        detalle: fuera
          ? "no cabe"
          : `gana ${dec(prog().objetivo[0] * m.x + prog().objetivo[1] * m.y)}`,
      };
    }),
  });

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Con fracciones" valor={lineal()} />
        <Dato
          nombre="Este plan entero"
          valor={
            paso().fase === "fraccion" || paso().valor === undefined
              ? "—"
              : paso().dentro === false
                ? "No cabe"
                : dec(paso().valor!)
          }
          activa={paso().fase === "mejor"}
        />
        <Dato nombre="Puntos revisados" valor={String(paso().revisados)} />
      </div>

      <Plano
        vista={vista}
        titulo={() =>
          `Región con sus puntos enteros. Óptimo con fracciones: ${lineal()}.`
        }
      />

      <CampoDatos
        etiqueta={ETIQUETA_PROGRAMA}
        inicial={TEXTO_TALLER}
        accion="Redondear"
        error={d.error}
        alEnviar={d.enviar}
        ejemplos={[
          {
            nombre: "Lejos del redondeo",
            texto: "x + 5y; x + 10y ≤ 20; x ≤ 2",
          },
          { nombre: "Otro caso", texto: "7x + 3y; 3x + 5y ≤ 19; 4x + y ≤ 11" },
        ]}
      />

      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const f = paso().fase;
          return [
            { texto: "función mejor_entero(c, restricciones):", activa: false },
            { texto: "    mejor ← nada", activa: false },
            {
              texto: "    para cada punto entero de la región:",
              activa: f === "mejor",
            },
            {
              texto: "        si valor(c, punto) > mejor:",
              activa: f === "mejor",
            },
            {
              texto: "            mejor ← valor(c, punto)",
              activa: f === "mejor",
            },
            {
              texto: "    devolver mejor",
              activa: f === "cota" || f === "entero",
            },
          ];
        }}
      >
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

const CAPITULOS = {
  plan: CapPlan,
  recortar: CapRecortar,
  deslizar: CapDeslizar,
  esquinas: CapEsquinas,
  simplex: CapSimplex,
  entrante: CapEntrante,
  enteros: CapEnteros,
};

export default function EscenaRegion(props: { capitulo: Capitulo }) {
  const Cap = CAPITULOS[props.capitulo];
  return <Cap />;
}
