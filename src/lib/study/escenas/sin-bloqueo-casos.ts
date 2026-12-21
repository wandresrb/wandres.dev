import {
  cadena,
  memoriaVacia,
  type Caso,
  type Dir,
  type Efecto,
  type Instr,
  type Maquina,
  type Memoria,
  type Programa,
  type Regs,
  type Valor,
} from "./sin-bloqueo";

export const punto = (d: Valor) => (d === null ? "nada" : `@${d}`);

function otraVez(r: Regs, e: Efecto): Efecto {
  const k = (r["k"] ?? 1) - 1;
  r["k"] = k;
  return k > 0 ? { ...e, salto: 0 } : { ...e, fin: true };
}

function hilo(
  nombre: string,
  veces: number,
  resto: Omit<Programa, "hilo" | "iniciales">,
): Programa {
  return { hilo: nombre, iniciales: { k: veces }, ...resto };
}

const leerC = (linea: number, celda: string, salto?: number): Instr => ({
  linea,
  corre: (m, r, h) => {
    r["v"] = m.celdas[celda]!;
    return {
      nota: `${h} lee ${celda}: guarda ${r["v"]} en su v.`,
      lee: true,
      salto,
      vuelo: { de: celda, a: `${h}.v`, texto: String(r["v"]) },
    };
  },
});

const sumar = (linea: number): Instr => ({
  linea,
  corre: (_, r, h) => {
    r["v"] = r["v"]! + 1;
    return { nota: `${h} suma en privado: su v vale ${r["v"]}. c no cambia.` };
  },
});

const escribirC = (linea: number, celda: string, acaba = true): Instr => ({
  linea,
  corre: (m, r, h) => {
    m.celdas[celda] = r["v"]!;
    const e: Efecto = {
      nota: `${h} escribe ${r["v"]} en ${celda}.`,
      vuelo: { de: `${h}.v`, a: celda, texto: String(r["v"]) },
    };
    return acaba ? otraVez(r, { ...e, hecho: true }) : e;
  },
});

const tomar = (linea: number, nombres: readonly string[]): Instr => ({
  linea,
  exclusiva: true,
  bloqueo: (m) => {
    const d = m.celdas["candado"] ?? 0;
    return d ? `espera el candado de ${nombres[d - 1]}` : undefined;
  },
  corre: (m, _, h) => {
    m.celdas["candado"] = nombres.indexOf(h) + 1;
    return { nota: `${h} toma el candado. Nadie más puede entrar.` };
  },
});

const soltar = (linea: number): Instr => ({
  linea,
  exclusiva: true,
  corre: (m, r, h) => {
    m.celdas["candado"] = 0;
    return otraVez(r, { nota: `${h} suelta el candado.`, hecho: true });
  },
});

const casC = (linea: number, celda: string): Instr => ({
  linea,
  exclusiva: true,
  corre: (m, r, h) => {
    const v = r["v"]!;
    if (m.celdas[celda] === v) {
      m.celdas[celda] = v + 1;
      return otraVez(r, {
        nota: `${h}: CAS(${celda}, ${v}, ${v + 1}) acierta. ${celda} seguía en ${v} y ahora vale ${v + 1}.`,
        cas: true,
        hecho: true,
        vuelo: { de: `${h}.v`, a: celda, texto: String(v + 1) },
      });
    }
    return {
      nota: `${h}: CAS(${celda}, ${v}, ${v + 1}) falla. ${celda} ya no vale ${v}, vale ${m.celdas[celda]}. No escribe nada y vuelve a leer.`,
      cas: false,
      salto: 0,
    };
  },
});

export const casSuelto = (memoria: number, esperado: number, nuevo: number) => {
  const acierta = memoria === esperado;
  return { acierta, memoria: acierta ? nuevo : memoria };
};

export type Modo = "suelto" | "candado" | "cas";

const CODIGO_CONTADOR: Record<Modo, readonly string[]> = {
  suelto: ["v ← leer c", "v ← v + 1", "c ← v"],
  candado: [
    "tomar candado",
    "v ← leer c",
    "v ← v + 1",
    "c ← v",
    "soltar candado",
  ],
  cas: ["repetir:", "  v ← leer c", "  si CAS(c, v, v + 1):", "    devolver"],
};

export function programaContador(
  nombre: string,
  modo: Modo,
  veces: number,
  todos: readonly string[],
): Programa {
  const instrs: Record<Modo, Instr[]> = {
    suelto: [leerC(0, "c"), sumar(1), escribirC(2, "c")],
    candado: [
      tomar(0, todos),
      leerC(1, "c"),
      sumar(2),
      escribirC(3, "c", false),
      soltar(4),
    ],
    cas: [leerC(1, "c"), casC(2, "c")],
  };
  return hilo(nombre, veces, {
    titulo: veces > 1 ? `incrementar × ${veces}` : "incrementar",
    codigo: CODIGO_CONTADOR[modo],
    instrs: instrs[modo],
    regs: ["v"],
  });
}

export function contador(
  modo: Modo,
  o: { inicio?: number; vecesA?: number; vecesB?: number } = {},
): Caso {
  const todos = ["A", "B"];
  return {
    id: `contador-${modo}`,
    memoria: () =>
      memoriaVacia(
        modo === "candado"
          ? { c: o.inicio ?? 0, candado: 0 }
          : { c: o.inicio ?? 0 },
      ),
    programas: [
      programaContador("A", modo, o.vecesA ?? 1, todos),
      programaContador("B", modo, o.vecesB ?? 1, todos),
    ],
    celdas: modo === "candado" ? ["c", "candado"] : ["c"],
  };
}

function nuevoNodo(m: Memoria, valor: number, hilo: string, apartar: boolean) {
  const otro = Object.entries(m.dentro).some(([h, v]) => v && h !== hilo);
  if (apartar && !otro) m.libres.push(...m.apartados.splice(0));
  const dir = m.libres.shift() ?? ((m.proxima += 100), m.proxima - 100);
  m.nodos[dir] = { dir, valor, sig: null, libre: false };
  return dir;
}

function conPila(valor: number) {
  const m = memoriaVacia({ cabeza: 300 });
  m.nodos[300] = { dir: 300, valor, sig: null, libre: false };
  m.historia.push(300);
  return m;
}

function pilaInicial(valores: readonly number[]) {
  const m = memoriaVacia({ cabeza: null, ver: 7 });
  const n = valores.length;
  valores.forEach((valor, k) => {
    const dir = 100 * (k + 1);
    m.nodos[dir] = {
      dir,
      valor,
      sig: k + 1 < n ? 100 * (k + 2) : null,
      libre: false,
    };
  });
  m.celdas["cabeza"] = n ? 100 : null;
  m.proxima = 100 * (n + 1);
  m.historia.push(m.celdas["cabeza"]!);
  return m;
}

interface Regla {
  version: boolean;
  apartar: boolean;
}

const LISO: Regla = { version: false, apartar: false };

function fijaCabeza(m: Memoria, d: Valor) {
  m.celdas["cabeza"] = d;
  m.historia.push(d);
  m.celdas["ver"] = (m.celdas["ver"] ?? 0) + 1;
}

function leerCabeza(
  linea: number,
  reg: string,
  regla: Regla,
  sigue?: number,
): Instr {
  return {
    linea,
    corre: (m, r, h) => {
      r[reg] = m.celdas["cabeza"]!;
      if (regla.version) r["e"] = m.celdas["ver"]!;
      m.dentro[h] = true;
      const marca = regla.version ? `, etiqueta ${r["e"]}` : "";
      return {
        nota: `${h} lee la cabeza: ${punto(r[reg]!)}${marca}.`,
        lee: true,
        salto: sigue,
        vuelo: { de: "cabeza", a: `${h}.${reg}`, texto: punto(r[reg]!) },
      };
    },
  };
}

function iguales(m: Memoria, r: Regs, esperado: Valor, regla: Regla) {
  return (
    m.celdas["cabeza"] === esperado &&
    (!regla.version || m.celdas["ver"] === r["e"])
  );
}

const explicar = (m: Memoria, r: Regs, esperado: Valor, regla: Regla) =>
  m.celdas["cabeza"] !== esperado
    ? `la cabeza es ${punto(m.celdas["cabeza"]!)}, no ${punto(esperado)}`
    : regla.version
      ? `la cabeza es ${punto(esperado)}, pero su etiqueta es ${m.celdas["ver"]}, no ${r["e"]}`
      : "";

function instrsPop(
  base: number,
  lineas: readonly [number, number, number, number],
  regla: Regla,
  acabar: (r: Regs, e: Efecto) => Efecto,
): Instr[] {
  const [lCabeza, lSig, lCas, lLibre] = lineas;
  return [
    {
      ...leerCabeza(lCabeza, "c", regla),
      corre: (m, r, h) => {
        const e = leerCabeza(lCabeza, "c", regla).corre(m, r, h);
        if (r["c"] !== null) return e;
        m.dentro[h] = false;
        return acabar(r, {
          ...e,
          nota: `${h} ve la pila vacía: no hay nada que sacar.`,
        });
      },
    },
    {
      linea: lSig,
      corre: (m, r, h) => {
        const nodo = m.nodos[r["c"]!]!;
        const ajena = nodo.libre && !m.apartados.includes(nodo.dir);
        if (ajena) m.usoLiberado++;
        r["s"] = nodo.sig;
        return {
          nota: ajena
            ? `${h} lee ${punto(r["c"]!)}.siguiente, pero ese nodo ya se liberó: lee memoria que no es suya.`
            : `${h} lee el siguiente de ${punto(r["c"]!)}: ${punto(r["s"]!)}.`,
          vuelo: { de: `n${r["c"]}`, a: `${h}.s`, texto: punto(r["s"]!) },
        };
      },
    },
    {
      linea: lCas,
      exclusiva: true,
      corre: (m, r, h) => {
        const c = r["c"]!;
        const a = r["s"]!;
        if (iguales(m, r, c, regla)) {
          fijaCabeza(m, a);
          m.dentro[h] = false;
          return {
            nota: `${h}: CAS(cabeza, ${punto(c)}, ${punto(a)}) acierta. La cabeza pasa a ${punto(a)}.`,
            cas: true,
          };
        }
        return {
          nota: `${h}: CAS falla: ${explicar(m, r, c, regla)}. Vuelve a leer.`,
          cas: false,
          salto: base,
        };
      },
    },
    {
      linea: lLibre,
      corre: (m, r, h) => {
        const nodo = m.nodos[r["c"]!]!;
        (m.salidas[h] ??= []).push(nodo.valor);
        nodo.libre = true;
        (regla.apartar ? m.apartados : m.libres).push(nodo.dir);
        return acabar(r, {
          nota: regla.apartar
            ? `${h} saca ${nodo.valor} y aparta ${punto(nodo.dir)}: su dirección no vuelve mientras alguien esté operando.`
            : `${h} saca ${nodo.valor} y libera ${punto(nodo.dir)}: esa dirección ya se puede reusar.`,
          hecho: true,
        });
      },
    },
  ];
}

function instrsPush(
  base: number,
  valor: number,
  lineas: readonly [number, number, number, number],
  regla: Regla,
  acabar: (r: Regs, e: Efecto) => Efecto,
): Instr[] {
  const [lNodo, lCabeza, lLink, lCas] = lineas;
  return [
    {
      linea: lNodo,
      corre: (m, r, h) => {
        const d = nuevoNodo(m, valor, h, regla.apartar);
        r["n"] = d;
        m.dentro[h] = true;
        return {
          nota: `${h} pide memoria para ${valor} y recibe ${punto(d)}. Solo ${h} conoce ese nodo.`,
        };
      },
    },
    leerCabeza(lCabeza, "c", regla),
    {
      linea: lLink,
      corre: (m, r, h) => {
        m.nodos[r["n"]!]!.sig = r["c"]!;
        return {
          nota: `${h} enlaza su nodo a ${punto(r["c"]!)}. Es privado: nadie más lo ve.`,
        };
      },
    },
    {
      linea: lCas,
      exclusiva: true,
      corre: (m, r, h) => {
        const c = r["c"]!;
        const n = r["n"]!;
        if (iguales(m, r, c, regla)) {
          fijaCabeza(m, n);
          m.dentro[h] = false;
          return acabar(r, {
            nota: `${h}: CAS(cabeza, ${punto(c)}, ${punto(n)}) acierta. El nodo queda publicado de un solo golpe.`,
            cas: true,
            hecho: true,
            vuelo: { de: `${h}.n`, a: "cabeza", texto: punto(n) },
          });
        }
        return {
          nota: `${h}: CAS falla: ${explicar(m, r, c, regla)}. Su nodo sigue privado: vuelve a leer.`,
          cas: false,
          salto: base + 1,
        };
      },
    },
  ];
}

const CODIGO_PUSH = (x: number) => [
  `n ← Nodo(${x})`,
  "repetir:",
  "  c ← leer cabeza",
  "  n.siguiente ← c",
  "  si CAS(cabeza, c, n):",
  "    devolver",
];

const CODIGO_POP = [
  "repetir:",
  "  c ← leer cabeza",
  "  si c es nada: devolver",
  "  s ← c.siguiente",
  "  si CAS(cabeza, c, s):",
  "    liberar(c)",
  "    devolver c.valor",
];

const fin = (_: Regs, e: Efecto): Efecto => ({ ...e, fin: true });

function push(nombre: string, x: number): Programa {
  return {
    hilo: nombre,
    titulo: `push(${x})`,
    codigo: CODIGO_PUSH(x),
    instrs: instrsPush(0, x, [0, 2, 3, 4], LISO, fin),
    regs: ["n", "c"],
    punteros: ["n", "c"],
  };
}

function pushSuelto(nombre: string, x: number): Programa {
  return {
    hilo: nombre,
    titulo: `push(${x})`,
    codigo: [`n ← Nodo(${x})`, "n.siguiente ← cabeza", "cabeza ← n"],
    regs: ["n"],
    punteros: ["n"],
    instrs: [
      instrsPush(0, x, [0, 1, 1, 2], LISO, fin)[0]!,
      {
        linea: 1,
        corre: (m, r, h) => {
          const c = m.celdas["cabeza"]!;
          m.nodos[r["n"]!]!.sig = c;
          return {
            nota: `${h} lee la cabeza y enlaza su nodo a ${punto(c)}.`,
            vuelo: { de: "cabeza", a: `n${r["n"]}`, texto: punto(c) },
          };
        },
      },
      {
        linea: 2,
        corre: (m, r, h) => {
          m.celdas["cabeza"] = r["n"]!;
          m.historia.push(r["n"]!);
          m.dentro[h] = false;
          return {
            nota: `${h} escribe la cabeza: ${punto(r["n"]!)}. No comprueba nada.`,
            fin: true,
            vuelo: { de: `${h}.n`, a: "cabeza", texto: punto(r["n"]!) },
          };
        },
      },
    ],
  };
}

export function pilaPush(modo: "suelto" | "cas"): Caso {
  const hacer = modo === "cas" ? push : pushSuelto;
  return {
    id: `pila-${modo}`,
    memoria: () => conPila(3),
    programas: [hacer("A", 1), hacer("B", 2)],
    celdas: [],
    conPila: true,
  };
}

export function pilaSola(): Caso {
  const pushA = push("A", 1);
  const inicio = pushA.instrs.length;
  const fila = pushA.codigo.length + 1;
  const lineas = (a: number, b: number, c: number, d: number) =>
    [a + fila, b + fila, c + fila, d + fila] as const;
  return {
    id: "pila-sola",
    memoria: () => conPila(3),
    programas: [
      {
        ...pushA,
        titulo: "push(1), luego pop",
        codigo: [...pushA.codigo, "", ...CODIGO_POP],
        instrs: [
          ...instrsPush(0, 1, [0, 2, 3, 4], LISO, (_, e) => e),
          ...instrsPop(inicio, lineas(1, 3, 4, 5), LISO, fin),
        ],
        regs: ["n", "c", "s"],
        punteros: ["n", "c", "s"],
      },
    ],
    celdas: [],
    conPila: true,
  };
}

export type Remedio = "nada" | "version" | "apartar";

export function aba(remedio: Remedio): Caso {
  const regla: Regla = {
    version: remedio === "version",
    apartar: remedio === "apartar",
  };
  const regs = regla.version ? ["c", "s", "e"] : ["c", "s"];
  const sigue = (_: Regs, e: Efecto): Efecto => e;
  return {
    id: `aba-${remedio}`,
    memoria: () => pilaInicial([1, 2, 3]),
    programas: [
      {
        hilo: "A",
        titulo: "pop()",
        codigo: CODIGO_POP,
        instrs: instrsPop(0, [1, 3, 4, 5], regla, fin),
        regs,
        punteros: ["c", "s"],
      },
      {
        hilo: "B",
        titulo: "pop, pop, push(9)",
        codigo: [
          "c ← leer cabeza",
          "s ← c.siguiente",
          "CAS(cabeza, c, s)",
          "liberar(c)",
          "c ← leer cabeza",
          "s ← c.siguiente",
          "CAS(cabeza, c, s)",
          "liberar(c)",
          "n ← Nodo(9)",
          "c ← leer cabeza",
          "n.siguiente ← c",
          "CAS(cabeza, c, n)",
        ],
        instrs: [
          ...instrsPop(0, [0, 1, 2, 3], regla, sigue),
          ...instrsPop(4, [4, 5, 6, 7], regla, sigue),
          ...instrsPush(8, 9, [8, 9, 10, 11], regla, fin),
        ],
        regs: regla.version ? ["c", "s", "n", "e"] : ["c", "s", "n"],
        punteros: ["c", "s", "n"],
      },
    ],
    celdas: regla.version ? ["ver"] : [],
    conPila: true,
  };
}

export type Orden = "relajado" | "release";

export function bandera(orden: Orden): Caso {
  const dato: Instr = {
    linea: 0,
    corre: (m, _, h) => {
      m.celdas["dato"] = 42;
      return {
        nota: `${h} escribe el dato: 42.`,
        vuelo: { de: `${h}.x`, a: "dato", texto: "42" },
      };
    },
  };
  const flag: Instr = {
    linea: 1,
    corre: (m, _, h) => {
      m.celdas["bandera"] = 1;
      return {
        nota:
          orden === "relajado"
            ? `${h} levanta la bandera. Se adelantó: el procesador reordenó las dos escrituras.`
            : `${h} levanta la bandera con Release: todo lo anterior ya es visible.`,
        vuelo: { de: `${h}.x`, a: "bandera", texto: "1" },
      };
    },
  };
  return {
    id: `bandera-${orden}`,
    memoria: () => memoriaVacia({ dato: 0, bandera: 0 }),
    programas: [
      {
        hilo: "A",
        titulo: "publica",
        codigo: [
          "dato ← 42",
          orden === "release" ? "bandera ← 1  (Release)" : "bandera ← 1",
        ],
        instrs: orden === "release" ? [dato, flag] : [flag, dato],
        regs: ["x"],
        iniciales: { x: 42 },
      },
      {
        hilo: "B",
        titulo: "lee",
        codigo: [
          orden === "release"
            ? "espera bandera = 1  (Acquire)"
            : "espera bandera = 1",
          "x ← leer dato",
        ],
        instrs: [
          {
            linea: 0,
            bloqueo: (m) =>
              m.celdas["bandera"] ? undefined : "espera la bandera",
            corre: (_, __, h) => ({
              nota: `${h} ve la bandera en 1: cree que el dato está listo.`,
            }),
          },
          {
            linea: 1,
            corre: (m, r, h) => {
              r["x"] = m.celdas["dato"]!;
              return {
                nota:
                  r["x"] === 42
                    ? `${h} lee el dato: 42.`
                    : `${h} lee el dato: 0. La bandera decía que estaba listo y no lo estaba.`,
                vuelo: { de: "dato", a: `${h}.x`, texto: String(r["x"]) },
              };
            },
          },
        ],
        regs: ["x"],
      },
    ],
    celdas: ["dato", "bandera"],
  };
}

export function anilloSpsc(capacidad: number, n: number): Caso {
  const celdas: Record<string, Valor> = { inicio: 0, fin: 0 };
  for (let i = 0; i < capacidad; i++) celdas[`d${i}`] = null;
  return {
    id: "spsc",
    memoria: () => memoriaVacia({ ...celdas }),
    anillo: capacidad,
    celdas: ["inicio", "fin"],
    programas: [
      {
        hilo: "A",
        titulo: `productor de ${n}`,
        codigo: [
          `si fin − inicio = ${capacidad}: espera`,
          `datos[fin mod ${capacidad}] ← x`,
          "fin ← fin + 1  (Release)",
        ],
        regs: ["x"],
        iniciales: { x: 1 },
        instrs: [
          {
            linea: 0,
            bloqueo: (m) =>
              m.celdas["fin"]! - m.celdas["inicio"]! === capacidad
                ? "el buffer está lleno"
                : undefined,
            corre: (m, _, h) => ({
              nota: `${h} lee inicio con Acquire: hay sitio.`,
              vuelo: {
                de: "inicio",
                a: `${h}.x`,
                texto: String(m.celdas["inicio"]),
              },
            }),
          },
          {
            linea: 1,
            corre: (m, r, h) => {
              const i = m.celdas["fin"]! % capacidad;
              m.celdas[`d${i}`] = r["x"]!;
              return {
                nota: `${h} deja ${r["x"]} en la casilla ${i}. El consumidor aún no la ve.`,
                vuelo: { de: `${h}.x`, a: `d${i}`, texto: String(r["x"]) },
              };
            },
          },
          {
            linea: 2,
            corre: (m, r, h) => {
              m.celdas["fin"] = m.celdas["fin"]! + 1;
              r["x"] = r["x"]! + 1;
              const acaba = r["x"]! > n;
              return {
                nota: `${h} publica fin = ${m.celdas["fin"]} con Release: ahora el dato se ve.`,
                salto: acaba ? undefined : 0,
                fin: acaba,
                hecho: true,
              };
            },
          },
        ],
      },
      {
        hilo: "B",
        titulo: `consumidor de ${n}`,
        codigo: [
          "si inicio = fin: espera",
          `x ← datos[inicio mod ${capacidad}]`,
          "inicio ← inicio + 1  (Release)",
        ],
        regs: ["x"],
        instrs: [
          {
            linea: 0,
            bloqueo: (m) =>
              m.celdas["fin"] === m.celdas["inicio"]
                ? "el buffer está vacío"
                : undefined,
            corre: (m, _, h) => ({
              nota: `${h} lee fin con Acquire: hay algo que sacar.`,
              vuelo: { de: "fin", a: `${h}.x`, texto: String(m.celdas["fin"]) },
            }),
          },
          {
            linea: 1,
            corre: (m, r, h) => {
              const i = m.celdas["inicio"]! % capacidad;
              r["x"] = m.celdas[`d${i}`]!;
              return {
                nota: `${h} lee ${r["x"]} de la casilla ${i}.`,
                vuelo: { de: `d${i}`, a: `${h}.x`, texto: String(r["x"]) },
              };
            },
          },
          {
            linea: 2,
            corre: (m, r, h) => {
              m.celdas["inicio"] = m.celdas["inicio"]! + 1;
              (m.salidas[h] ??= []).push(r["x"]!);
              const acaba = m.salidas[h]!.length === n;
              return {
                nota: `${h} publica inicio = ${m.celdas["inicio"]} con Release: la casilla queda libre.`,
                salto: acaba ? undefined : 0,
                fin: acaba,
                hecho: true,
              };
            },
          },
        ],
      },
    ],
  };
}

export function pilaSana(m: Maquina, entraron: readonly number[]) {
  const vivos = cadena(m.mem).map((d: Dir) => m.mem.nodos[d]!);
  const dentro = vivos.filter((n) => !n.libre).map((n) => n.valor);
  const salieron = Object.values(m.mem.salidas).flat();
  const perdidos = entraron.filter(
    (v) => !dentro.includes(v) && !salieron.includes(v),
  );
  const conLiberado = vivos.some((n) => n.libre);
  return {
    sana: !conLiberado && perdidos.length === 0,
    perdidos,
    conLiberado,
  };
}

export function veredictoAba(m: Maquina) {
  if (!pilaSana(m, [1, 2, 3, 9]).sana) return "rota";
  return m.mem.usoLiberado ? "liberada" : "bien";
}
