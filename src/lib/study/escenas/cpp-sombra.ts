import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

export const ROJA = 0xfa;
export const LIBERADA = 0xfd;

export const hex = (b: number) => b.toString(16).padStart(2, "0");

export function sombraDe(t: number) {
  const bytes = Array<number>(Math.floor(t / 8)).fill(0);
  if (t % 8) bytes.push(t % 8);
  return bytes;
}

export function vista(t: number, vivo: boolean) {
  const b = sombraDe(t).map((x) => (vivo ? x : LIBERADA));
  const fila = [ROJA, ...b];
  while (fila.length < 5) fila.push(ROJA);
  return fila;
}

const conSigno = (b: number) => (b > 127 ? b - 256 : b);

export function salta(s: number, d: number, t: number) {
  const k = conSigno(s);
  return k !== 0 && d + t - 1 >= k;
}

export interface Acceso {
  grupo: number;
  sombra: number;
  d: number;
  salta: boolean;
  cuenta: string;
}

export function acceder(
  tam: number,
  vivo: boolean,
  offset: number,
  t: number,
): Acceso {
  const fila = vista(tam, vivo);
  const grupo = Math.min(1 + Math.floor(offset / 8), fila.length - 1);
  const s = fila[grupo]!;
  const d = offset % 8;
  const k = conSigno(s);
  const cuenta = k === 0 ? "sombra 00: se sigue" : `${d} + ${t} - 1 >= ${k}`;
  return { grupo, sombra: s, d, salta: salta(s, d, t), cuenta };
}

const fila = (c: Cinta, tam: number, vivo: boolean) =>
  c.tira(
    "s",
    "sombra: un byte por cada 8 de memoria",
    vista(tam, vivo).map(hex),
    false,
  );

const marcar = (c: Cinta, tam: number, vivo: boolean) => {
  const v = vista(tam, vivo);
  c.pintar(
    "s",
    Object.fromEntries(
      v.map((b, k) => [k, b === ROJA || b === LIBERADA ? "fuera" : "base"]),
    ),
  );
};

const CODIGO = [
  "// Para un acceso de t bytes en dir",
  "signed char s = *sombra(dir);",
  "if (s != 0 && (long)(dir & 7) + t - 1 >= s)",
  "    informar(dir, t);",
];

function mesa() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  return { c, g };
}

function sombra(): PasoCeldas[] {
  const { c, g } = mesa();
  g.paso(
    0,
    () => {
      c.tira(
        "m",
        "tu memoria, en grupos de 8 bytes",
        ["8 bytes", "4 + 4"],
        false,
      );
    },
    "ASan guarda aparte una descripción de la memoria, la **memoria sombra**. Cada 8 bytes de tu programa tienen 1 byte de sombra, que dice cuántos de esos 8 se pueden tocar.",
  );
  g.paso(
    0,
    () => {
      c.tira("s", "sombra", [hex(0)], false);
    },
    "Tres `int` son 12 bytes, que caen en dos grupos. El primero está entero: su sombra es `00`.",
  );
  g.pregunta(0, {
    pregunta:
      "Del segundo grupo solo se pueden usar 4 bytes. ¿Cuál es su byte de sombra?",
    opciones: opciones([
      ["04", "`04`"],
      ["00", "`00`"],
      ["0c", "`0c`, que es 12"],
    ]),
    respuesta: () => hex(sombraDe(12)[1]!),
    pista:
      "La sombra dice cuántos de los primeros bytes de ese grupo se pueden usar. No guarda el tamaño del bloque.",
    acierto: "Un valor `k`, de `01` a `07`: solo los primeros `k`.",
  });
  g.paso(
    0,
    () => {
      fila(c, 12, true);
      marcar(c, 12, true);
    },
    "Ese es el bloque, leído de la sombra real con ASan en esta Mac. Los `fa` son **zonas rojas**: memoria que nunca se le da a nadie, con sombra negativa.",
  );
  g.paso(
    1,
    () => {
      c.cuenta("dirección", "(dir >> 3) + desplazamiento");
      c.cuenta("desplazamiento aquí", "0x8000020000");
    },
    "Encontrar la sombra es una cuenta: dividir entre 8 y sumar un desplazamiento fijo. No hace falta ninguna estructura de datos, y por eso es rápido. El desplazamiento depende de la plataforma: este es el de esta Mac.",
  );
  return g.pasos;
}

function leer(): PasoCeldas[] {
  const { c, g } = mesa();
  const pasoLeer = (
    nombre: string,
    offset: number,
    texto: (a: Acceso) => string,
  ) => {
    const a = acceder(12, true, offset, 4);
    g.paso(
      [1, 2],
      () => {
        c.sinMarcas("s");
        c.marca("s", nombre, a.grupo, a.salta);
        c.cuenta("dir & 7", a.d);
        c.cuenta("t", 4);
        c.cuenta("cuenta", a.cuenta);
        c.fallo = a.salta
          ? {
              id: "asan",
              titulo: "ASan informa: heap-buffer-overflow",
              norma: "un entero más allá del final",
            }
          : undefined;
      },
      texto(a),
    );
  };
  g.paso(
    1,
    () => {
      fila(c, 12, true);
      marcar(c, 12, true);
    },
    "Antes de cada lectura o escritura, el compilador añade esa comprobación. Sigue los accesos a este bloque de tres `int`.",
  );
  pasoLeer("v[0]", 0, () => "`v[0]`: sombra `00`. Todo va bien y se sigue.");
  const v2 = acceder(12, true, 8, 4);
  pasoLeer(
    "v[2]",
    8,
    () =>
      `\`v[2]\` cae en el grupo parcial, con \`dir & 7\` igual a 0. La cuenta \`${v2.cuenta}\` es falsa: el acceso es válido.`,
  );
  const v3 = acceder(12, true, 12, 4);
  g.pregunta(2, {
    pregunta: `\`v[3]\` está en el mismo grupo, con \`dir & 7\` igual a ${v3.d}. ¿Salta?`,
    opciones: opciones([
      ["si", `Sí: \`${v3.cuenta}\` es verdadero`],
      ["no", "No: el grupo tiene sombra positiva"],
    ]),
    respuesta: () => (v3.salta ? "si" : "no"),
    pista: "Haz la cuenta: `4 + 4 - 1` y compáralo con 4.",
    acierto: "Se detecta con exactitud de byte.",
  });
  pasoLeer(
    "v[3]",
    12,
    () =>
      "Un entero más allá del final. Un valor negativo hace que la comparación siempre dé verdadero, por eso una zona roja salta siempre.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: CODIGO }));
}

function liberar(): PasoCeldas[] {
  const { c, g } = mesa();
  const codigo = [
    "std::vector<int> v{1, 2, 3};",
    "int* p = &v[0];",
    "v.push_back(4);",
    'std::println("{}", *p);',
  ];
  g.paso(
    1,
    () => {
      fila(c, 12, true);
      marcar(c, 12, true);
      c.marca("s", "p", 1);
    },
    "`p` apunta al principio del bloque de 12 bytes.",
  );
  g.pregunta(2, {
    pregunta:
      "`push_back` reserva otro bloque, copia y libera el viejo. ¿Qué le pasa a la sombra del viejo?",
    opciones: opciones([
      ["fd", "Se marca como prohibida"],
      ["igual", "Sigue igual: los bytes aún están"],
    ]),
    respuesta: () => (vista(12, false)[1] === LIBERADA ? "fd" : "igual"),
    pista: "Si siguiera igual, ¿quién notaría una lectura de `*p`?",
    acierto: "ASan marca el bloque entero con `fd`.",
  });
  g.paso(
    2,
    () => {
      fila(c, 12, false);
      marcar(c, 12, false);
      c.marca("s", "p", 1, true);
      c.cuenta("cuarentena", "sí");
    },
    "Además lo pone en **cuarentena**: durante un rato, `malloc` no lo vuelve a entregar. Si lo reutilizara, el puntero viejo apuntaría a un bloque válido y nadie notaría nada.",
  );
  g.paso(
    3,
    () => {
      c.fallo = {
        id: "asan",
        titulo: "heap-use-after-free",
        norma: "AddressSanitizer",
      };
      c.salida.push(
        "=>0x602000000980: fa fa fd fd fa fa fd fd fa fa 00 00 fa fa[fd]fd",
      );
    },
    "El byte negativo hace saltar la comprobación. Es la línea real de esta ejecución: el `[fd]` entre corchetes es la dirección culpable, y `[fd]fd` son los dos grupos del bloque de 12 bytes.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export const CAPITULOS_SOMBRA = {
  sombra: () => sombra().map((p) => ({ ...p, codigo: CODIGO })),
  leer,
  liberar,
} as const;
export type CapituloSombra = keyof typeof CAPITULOS_SOMBRA;

export interface Prueba {
  tam: number;
  vivo: boolean;
  offset: number;
  t: number;
}

export function probarAcceso(p: Prueba) {
  const { c, g } = mesa();
  const a = acceder(p.tam, p.vivo, p.offset, p.t);
  g.paso(
    [1, 2],
    () => {
      fila(c, p.tam, p.vivo);
      marcar(c, p.tam, p.vivo);
      c.marca("s", `offset ${p.offset}`, a.grupo, a.salta);
      c.cuenta("sombra", hex(a.sombra));
      c.cuenta("dir & 7", a.d);
      c.cuenta("cuenta", a.cuenta);
      if (a.salta)
        c.fallo = {
          id: "asan",
          titulo:
            a.sombra === LIBERADA
              ? "ASan informa: heap-use-after-free"
              : "ASan informa: heap-buffer-overflow",
          norma: "modelo de la comprobación",
        };
    },
    a.salta ? "Salta el informe." : "El acceso es válido.",
  );
  const logros = new Set<string>();
  if (!a.salta && a.sombra > 0 && a.sombra < 8) logros.add("parcial");
  if (a.salta && a.sombra > 0 && a.sombra < 8) logros.add("borde");
  if (a.salta && a.sombra === ROJA) logros.add("roja");
  if (a.salta && a.sombra === LIBERADA) logros.add("liberada");
  return { pasos: g.pasos.map((x) => ({ ...x, codigo: CODIGO })), logros };
}
