import type { FilaBarra } from "./crecimiento-guiones";
import {
  opciones,
  type Dato,
  type Linea,
  type Medida,
  type Pregunta,
} from "./crecimiento-tipos";
import {
  CLAVES_SIMPLES,
  TablaSondeo,
  atraccion,
  racimos,
  sondeos,
  type Fase,
  type Op,
  type Opciones,
  type PasoTabla,
} from "./sondeo";
import { clavesAlAzar } from "./sondeo-medidas";
import type { Clave } from "./tabla-hash";

export interface Bitacora {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface TiraMemoria {
  titulo: string;
  celdas: readonly string[];
  orden?: readonly number[];
  porLinea?: number;
  foco?: readonly number[];
}

export type PasoSondeo = Omit<Partial<PasoTabla>, "texto"> & {
  texto: string;
  predice?: Pregunta | undefined;
  datos?: readonly Dato[] | undefined;
  medida?: Medida | undefined;
  filas?: readonly FilaBarra[] | undefined;
  titulo?: string | undefined;
  tabla?: Bitacora | undefined;
  tiras?: readonly TiraMemoria[] | undefined;
  verRacimos?: boolean | undefined;
  sinAtraccion?: boolean | undefined;
  marcadas?: readonly number[] | undefined;
  codigo?: readonly Linea[] | undefined;
  vaciando?: boolean | undefined;
};

const CODIGO: Record<
  "poner" | "buscar" | "borrar" | "rehash",
  readonly { texto: string; fases?: readonly Fase[] }[]
> = {
  poner: [
    { texto: "función poner(t, clave):" },
    {
      texto: "    si (vivas + lápidas + 1) / t.m > umbral:",
      fases: ["umbral"],
    },
    { texto: "        crecer(t)" },
    { texto: "    primera ← nada" },
    { texto: "    para k desde 0:" },
    { texto: "        c ← (hash(clave) + k) mod t.m", fases: ["hash"] },
    { texto: "        si t[c] está vacía:", fases: ["vacia"] },
    {
      texto: "            usar primera, o c si no hay",
      fases: ["coloca", "reusa"],
    },
    { texto: "            devolver" },
    { texto: "        si t[c] es lápida:", fases: ["salta-lapida"] },
    { texto: "            primera ← primera, o c" },
    { texto: "        si no, si t[c].clave = clave:", fases: ["ocupada"] },
    { texto: "            reemplazar y devolver", fases: ["reemplaza"] },
  ],
  buscar: [
    { texto: "función buscar(t, clave):" },
    { texto: "    para k desde 0 hasta t.m − 1:" },
    { texto: "        c ← (hash(clave) + k) mod t.m", fases: ["hash"] },
    { texto: "        si t[c] está vacía:" },
    { texto: "            devolver nada", fases: ["no-esta"] },
    { texto: "        si t[c] es lápida: seguir", fases: ["salta-lapida"] },
    { texto: "        si t[c].clave = clave:", fases: ["ocupada"] },
    { texto: "            devolver t[c].valor", fases: ["encuentra"] },
    { texto: "    devolver nada", fases: ["sin-vacias"] },
  ],
  borrar: [
    { texto: "función borrar(t, clave):" },
    { texto: "    para k desde 0 hasta t.m − 1:" },
    { texto: "        c ← (hash(clave) + k) mod t.m", fases: ["hash"] },
    { texto: "        si t[c] está vacía:" },
    { texto: "            devolver nada", fases: ["no-esta"] },
    { texto: "        si t[c] es lápida: seguir", fases: ["salta-lapida"] },
    { texto: "        si t[c].clave = clave:", fases: ["ocupada"] },
    { texto: "            t[c] ← lápida", fases: ["lapida", "borra"] },
    { texto: "            devolver" },
  ],
  rehash: [
    { texto: "función rehash(t, nuevo_m):" },
    { texto: "    viejas ← t.celdas" },
    { texto: "    t.m ← nuevo_m", fases: ["crece"] },
    { texto: "    t.celdas ← nuevo_m cubetas vacías", fases: ["crece"] },
    { texto: "    para cada clave viva en viejas:" },
    { texto: "        poner(t, clave)", fases: ["crece"] },
    { texto: "    # las lápidas no se copian" },
  ],
};

export function lineasDe(p: PasoSondeo, parado: boolean): Linea[] {
  if (p.codigo)
    return p.codigo.map((l) => ({
      ...l,
      activa: Boolean(l.activa) && !parado,
    }));
  const op: Op = p.op ?? "poner";
  const fase = p.fase;
  const bloque =
    fase === "crece" ? CODIGO.rehash : CODIGO[op === "mutar" ? "buscar" : op];
  return bloque.map((l) => ({
    texto:
      p.vaciando && l.texto.includes("← lápida")
        ? l.texto.replace("lápida", "vacía")
        : l.texto,
    activa: !parado && fase !== undefined && (l.fases?.includes(fase) ?? false),
  }));
}

export const nuevaTabla = (
  m: number,
  o: Partial<Opciones<Clave>> = {},
): TablaSondeo<Clave> =>
  new TablaSondeo<Clave>({ m, reglas: CLAVES_SIMPLES, ...o });

export function llenar(tabla: TablaSondeo<Clave>, claves: readonly Clave[]) {
  for (const k of claves) tabla.ejecutar("poner", k);
}

export function preguntarFinal(
  pasos: PasoTabla[],
  enunciado: string,
  pista: string,
): PasoSondeo[] {
  const final = pasos.at(-1)!;
  const i = Math.max(
    0,
    pasos.findIndex((p) => p.fase === "hash"),
  );
  return pasos.map((p, k) =>
    k === i
      ? {
          ...p,
          predice: { enunciado, respuesta: final.cursor ?? -1, pista },
        }
      : p,
  );
}

const coma = (v: number, d = 1) => v.toFixed(d).replace(".", ",");

export function guionAbierto(): PasoSondeo[] {
  const t = nuevaTabla(7);
  return [
    t.inicio(
      "Siete cubetas en anillo: después de la 6 viene otra vez la 0. Cada cubeta que una clave prueba es un sondeo.",
    ),
    ...t.ejecutar("poner", 23),
    ...t.ejecutar("poner", 9),
    ...preguntarFinal(
      t.ejecutar("poner", 10),
      "¿en qué cubeta termina el 10? Tócala.",
      "Empieza en 10 mod 7 = 3 y avanza hasta encontrar una libre.",
    ),
    ...preguntarFinal(
      t.ejecutar("poner", 16),
      "¿en qué cubeta termina el 16? Tócala.",
      "16 mod 7 = 2. Sigue el anillo desde ahí y salta las ocupadas.",
    ),
    {
      fase: "coloca",
      op: "poner",
      foto: t.foto(),
      texto:
        "Las claves viven en el propio array, una al lado de otra. Probar la siguiente cubeta se llama sondeo lineal, y a esta forma de guardar, direccionamiento abierto.",
    },
  ];
}

export function guionBuscar(): PasoSondeo[] {
  const t = nuevaTabla(7);
  llenar(t, [23, 9, 10, 16]);
  return [
    t.inicio(
      "Buscar sigue la misma secuencia que siguió poner. Mira cómo busca el 16, que quedó lejos de su cubeta.",
    ),
    ...t.ejecutar("buscar", 16),
    ...preguntarFinal(
      t.ejecutar("buscar", 30),
      "30 mod 7 = 2. ¿En qué cubeta se detiene la búsqueda? Tócala.",
      "Se detiene en la primera cubeta vacía que encuentre desde la 2.",
    ),
    {
      fase: "no-esta",
      op: "buscar",
      foto: t.foto(),
      texto:
        "Dos formas de parar: encontrar la clave, o llegar a una cubeta vacía. Una vacía prueba que la clave no existe, porque poner la habría dejado ahí.",
    },
  ];
}

export function guionVuelta(): PasoSondeo[] {
  const t = nuevaTabla(7);
  return [
    t.inicio(
      "Tres claves que quieren la última cubeta: 6, 13 y 20 dan resto 6.",
    ),
    ...t.ejecutar("poner", 6),
    ...t.ejecutar("poner", 13),
    ...preguntarFinal(
      t.ejecutar("poner", 20),
      "¿en qué cubeta termina el 20? Tócala.",
      "La 6 y la 0 ya están ocupadas, y la cuenta sigue por el anillo.",
    ),
    ...t.ejecutar("buscar", 20),
    {
      fase: "encuentra",
      op: "buscar",
      foto: t.foto(),
      texto:
        "El mod m hace la vuelta: (6 + 1) mod 7 = 0. Quien lo olvida busca una cubeta 7 que no existe, y es un fallo clásico.",
    },
  ];
}

const conRacimos = (p: PasoSondeo): PasoSondeo => ({ ...p, verRacimos: true });

export function guionRacimos(): PasoSondeo[] {
  const t = nuevaTabla(10);
  llenar(t, [3, 4, 5]);
  const foto = t.foto();
  const atrae = atraccion(foto);
  const mayor = atrae.indexOf(Math.max(...atrae));
  const pasos: PasoSondeo[] = [
    {
      ...t.inicio(
        "Claves en las cubetas 3, 4 y 5. Un tramo de cubetas ocupadas seguidas se llama racimo. Una clave nueva cae en cualquiera de las 10, al azar.",
      ),
      sinAtraccion: true,
    },
    {
      ...t.inicio("Si cae en una ocupada, avanza hasta la siguiente libre."),
      sinAtraccion: true,
      predice: {
        enunciado:
          "¿qué cubeta libre es la más probable para esa clave? Tócala.",
        respuesta: mayor,
        pista: "Una clave que cae en la 3, en la 4 o en la 5 sigue avanzando.",
      },
    },
    t.inicio(
      `Cada cubeta libre muestra cuántas posiciones de inicio terminan en ella. La ${mayor} recibe a quien cae en cuatro: 3, 4, 5 y ella misma. Una cubeta suelta, solo a quien cae en ella.`,
    ),
    ...t.ejecutar("poner", 14),
  ];
  const tras = atraccion(t.foto());
  pasos.push(
    t.inicio(
      `El tramo ya mide 4, y la cubeta siguiente atrae a ${Math.max(...tras)} posiciones. Cuanto más largo es un tramo, más probable es que crezca.`,
    ),
  );
  pasos.push(
    t.inicio(
      "Eso se llama agrupamiento primario: cada racimo atrae más claves, y por eso crece.",
    ),
  );
  return pasos.map(conRacimos);
}

export const clavesCortas = (n: number, semilla: number) =>
  [...new Set(clavesAlAzar(n * 2, semilla).map((k) => k % 1000))].slice(0, n);

const CLAVES_RACIMOS = clavesCortas(16, 11);

const mayorRacimo = (p: PasoTabla) =>
  Math.max(0, ...racimos(p.foto).map((r) => r.largo));

export function guionJuntan(): PasoSondeo[] {
  const t = nuevaTabla(23, { umbral: 1 });
  const claves = CLAVES_RACIMOS;
  const datos = (p: PasoTabla, ultimos?: number): Dato[] => [
    { nombre: "claves", valor: String(p.foto.vivas) },
    {
      nombre: "racimo mayor",
      valor: String(mayorRacimo(p)),
      activa: true,
    },
    { nombre: "último, sondeos", valor: ultimos ? String(ultimos) : "·" },
  ];
  const inicio = t.inicio(
    "23 cubetas y claves al azar. Primero se reparten sin problema.",
  );
  const pasos: PasoSondeo[] = [{ ...inicio, datos: datos(inicio) }];
  llenar(t, claves.slice(0, 8));
  const ocho = t.inicio(
    "Con 8 claves ya aparecen tramos sueltos: son los racimos.",
  );
  pasos.push({ ...ocho, datos: datos(ocho) });
  let anterior = mayorRacimo(ocho);
  for (const k of claves.slice(8)) {
    const q = t.ejecutar("poner", k).at(-1)!;
    const largo = mayorRacimo(q);
    const salto = largo - anterior;
    pasos.push({
      ...q,
      datos: datos(q, t.ultimos),
      texto:
        salto >= 2
          ? `${k} tapó el hueco entre dos racimos: se juntaron y el mayor pasó de ${anterior} a ${largo}.`
          : `${k} entró tras ${sondeos(t.ultimos)}. El racimo mayor mide ${largo}.`,
    });
    anterior = largo;
  }
  const fin = t.inicio(
    `Con ${claves.length} claves en 23 cubetas (carga ${coma(claves.length / 23, 2)}), un solo racimo mide ${anterior}: dos racimos que se tocan se vuelven uno.`,
  );
  pasos.push({ ...fin, datos: datos(fin, t.ultimos) });
  return pasos.map(conRacimos);
}

export function guionBorrar(vaciar: boolean): PasoSondeo[] {
  const t = nuevaTabla(7, { vaciarAlBorrar: vaciar });
  llenar(t, [23, 9, 10, 16]);
  const marca = (p: PasoSondeo): PasoSondeo => ({ ...p, vaciando: vaciar });
  const pasos: PasoSondeo[] = [
    t.inicio(
      vaciar
        ? "La tabla de antes: 23, 9, 10 y 16 en fila. Toca borrar el 9, y este programa vacía su cubeta, que es lo primero que se te ocurriría."
        : "La misma tabla, pero ahora borrar deja una marca en la cubeta. Se llama lápida.",
    ),
    ...t.ejecutar("borrar", 9),
    ...preguntarFinal(
      t.ejecutar("buscar", 16),
      "ahora busca 16, que empieza en la 2. ¿En qué cubeta se detiene? Tócala.",
      "Empieza en la 2 y se detiene en una vacía, o en el propio 16.",
    ),
  ];
  pasos.push({
    ...pasos.at(-1)!,
    predice: undefined,
    texto: vaciar
      ? "El 10 y el 16 siguen en la tabla, pero la cubeta vacía cortó el camino hasta los dos. Apaga el interruptor y compara."
      : "La lápida dice «aquí hubo algo, sigue buscando». La búsqueda pasó por encima y encontró el 16.",
  });
  return pasos.map(marca);
}

export function guionLapida(): PasoSondeo[] {
  const t = nuevaTabla(7);
  llenar(t, [23, 9, 10]);
  t.ejecutar("borrar", 9);
  const pasos: PasoSondeo[] = [
    t.inicio(
      "Una lápida no es una clave, pero sí ocupa una cubeta. Mira las tres reglas con esta tabla.",
    ),
    ...t.ejecutar("buscar", 30),
    t.inicio(
      "Primera regla: buscar pasa por encima de las lápidas, sin detenerse. Solo una vacía de verdad la detiene.",
    ),
    ...preguntarFinal(
      t.ejecutar("poner", 37),
      "37 mod 7 = 2 y no está en la tabla. ¿En qué cubeta queda? Tócala.",
      "Recorre hasta una vacía, y luego vuelve a la primera lápida que vio.",
    ),
    t.inicio(
      "Segunda regla: insertar reutiliza la primera lápida, tras comprobar que la clave no está más adelante.",
    ),
  ];
  t.ejecutar("poner", 16);
  t.ejecutar("borrar", 37);
  pasos.push(
    t.inicio(
      "Tercera regla: las lápidas cuentan en la carga. Con 3 claves y 1 lápida, 4 de 7 cubetas están en uso: 0,57.",
    ),
    ...t.ejecutar("poner", 1).map((p) =>
      p.fase === "umbral"
        ? {
            ...p,
            texto:
              "Una clave nueva serían 5 de 7, un 0,71, por encima de 0,7. Sin contar la lápida parecerían 4 de 7, y la tabla no crecería.",
          }
        : p,
    ),
    t.inicio(
      "Al crecer, las lápidas desaparecen: solo se reinsertan las claves vivas.",
    ),
  );
  return pasos;
}

const nombreOp = (op: string, clave: Clave) => `${op} ${clave}`;

export function guionTraza(): PasoSondeo[] {
  const t = nuevaTabla(7);
  const filas: string[][] = [];
  const pasos: PasoSondeo[] = [
    t.inicio(
      "Las claves 10, 17, 24 y 31 tienen todas resto 3 entre 7. Sigue cada operación; abajo queda escrita.",
    ),
  ];
  const tabla = (): Bitacora => ({
    columnas: ["Operación", "Sondea", "Vivas", "Lápidas"],
    filas: [...filas],
  });
  pasos[0] = { ...pasos[0]!, tabla: tabla() };
  const correr = (
    op: "poner" | "buscar" | "borrar",
    clave: Clave,
    pregunta?: { enunciado: string; pista: string },
    breve = false,
  ) => {
    const todos = t.ejecutar(op, clave);
    const nuevos = breve ? todos.slice(-1) : todos;
    const ruta = nuevos.at(-1)?.ruta ?? [];
    const antes = tabla();
    filas.push([
      nombreOp(op, clave),
      ruta.join(", "),
      String(t.vivas),
      String(t.lapidas),
    ]);
    const despues = tabla();
    const hechos = nuevos.map((p, i) => ({
      ...p,
      tabla: i === nuevos.length - 1 ? despues : antes,
    }));
    pasos.push(
      ...(pregunta
        ? preguntarFinal(hechos, pregunta.enunciado, pregunta.pista).map(
            (p, i) => ({ ...p, tabla: hechos[i]!.tabla }),
          )
        : hechos),
    );
  };
  correr("poner", 10, undefined, true);
  correr("poner", 17, undefined, true);
  correr("poner", 24, undefined, true);
  correr("borrar", 17);
  correr("buscar", 24, {
    enunciado: "buscar 24 empieza en la 3. ¿Dónde termina? Tócala.",
    pista: "La lápida de la 4 no detiene la búsqueda.",
  });
  correr("buscar", 31);
  correr("poner", 31, {
    enunciado: "poner 31 ya sabe que no está. ¿En qué cubeta queda? Tócala.",
    pista: "Vuelve a la primera lápida que vio.",
  });
  pasos.push({
    ...pasos.at(-1)!,
    texto:
      "Poner hizo lo mismo que buscar y volvió a la primera lápida. Si lo pusiera en la 6, dejaría una lápida inútil y alargaría cada búsqueda futura.",
  });
  return pasos;
}

export function guionDuplicado(): PasoSondeo[] {
  const t = nuevaTabla(7, { sinComprobar: true });
  llenar(t, [10, 17, 24]);
  t.ejecutar("borrar", 17);
  return [
    t.inicio(
      "Lápida en la 4 y el 24 en la 5. ¿Por qué no usar la lápida en cuanto aparece? Este programa lo hace: vuelve a poner 24.",
    ),
    ...t.ejecutar("poner", 24).map((p) =>
      p.fase === "reusa"
        ? {
            ...p,
            texto:
              "24 entró en la lápida sin mirar más adelante, y ya estaba en la 5. Ahora la tabla tiene la clave dos veces.",
          }
        : p,
    ),
    ...t.ejecutar("borrar", 24),
    ...t.ejecutar("buscar", 24).map((p) =>
      p.fase === "encuentra"
        ? {
            ...p,
            texto:
              "Borraste el 24 y la búsqueda lo sigue encontrando. Por eso hay que terminar la búsqueda antes de reutilizar la lápida.",
          }
        : p,
    ),
  ];
}

const final = (pasos: PasoTabla[]) => pasos.at(-1)!;

export function guionLlena(sinContar: boolean): PasoSondeo[] {
  const t = nuevaTabla(7, { noContarLapidas: sinContar });
  const pasos: PasoSondeo[] = [
    t.inicio(
      sinContar
        ? "Muchas altas y bajas, y este programa no cuenta las lápidas en la carga. Solo sobrevivirán dos claves."
        : "Las mismas altas y bajas, pero ahora las lápidas cuentan en la carga.",
    ),
  ];
  const ronda = (clave: Clave, borra: Clave | undefined) => {
    const ultimo = final(t.ejecutar("poner", clave));
    pasos.push(
      borra === undefined
        ? ultimo
        : {
            ...final(t.ejecutar("borrar", borra)),
            texto: `Entró ${clave} y salió ${borra}. Vivas: ${t.vivas}. Lápidas: ${t.lapidas}.`,
          },
    );
  };
  ronda(2, undefined);
  ronda(9, 2);
  ronda(0, 0);
  ronda(1, 1);
  ronda(3, 3);
  ronda(5, undefined);
  ronda(4, 4);
  ronda(6, 6);
  pasos.push(
    t.inicio(
      t.foto().celdas.some((c) => c.estado === "vacia")
        ? `Quedan cubetas vacías: la tabla creció antes de llenarse y dejó las lápidas atrás. Tiene ${t.m} cubetas.`
        : `Solo ${t.vivas} claves, y ninguna cubeta vacía. Según la carga que calcula este programa, va todo bien.`,
    ),
  );
  const busca = t.ejecutar("buscar", 44);
  pasos.push(
    ...busca.map((p, i) =>
      i === 0
        ? {
            ...p,
            predice: {
              enunciado: `¿cuántas cubetas mira para saber que 44 no está?`,
              respuesta: busca.at(-1)!.ruta?.length ?? 0,
              opciones: opciones(
                [...new Set([1, 3, busca.at(-1)!.ruta?.length ?? 0, t.m])].sort(
                  (a, b) => a - b,
                ),
              ),
              pista: "Una búsqueda solo se detiene en una cubeta vacía.",
            },
          }
        : p,
    ),
  );
  if (!sinContar) {
    pasos.push(
      t.inicio("Con la carga bien contada, la tabla nunca llega a este punto."),
    );
    return pasos;
  }
  pasos.push(...t.ejecutarRehash());
  pasos.push(...t.ejecutar("buscar", 44));
  pasos.push(
    t.inicio(
      `El rehash limpió la tabla aunque el número de claves no creció. Antes costó ${t.m} sondeos, y ahora ${sondeos(t.ultimos)}. Sin un tope, un programa con este error daría vueltas para siempre.`,
    ),
  );
  return pasos;
}
