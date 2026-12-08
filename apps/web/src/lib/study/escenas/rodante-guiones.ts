import { esMinuscula } from "@lib/caracteres";
import { mil, opciones } from "./crecimiento-tipos";
import {
  bitsDe,
  hashDe,
  ingenua,
  mover,
  numeroEntero,
  pesoDe,
  valor,
  type Movida,
} from "./hashing-de-cadenas";
import {
  cifrasDe,
  type Estacion,
  type Numero,
  type PasoRodante,
  type Rejilla,
  type TonoLetra,
} from "./rodante-tipos";

const CODIGO_INGENUA = [
  "función buscar(texto, patrón):",
  "    para cada posición i:",
  "        para cada letra j del patrón:",
  "            cuenta ← cuenta + 1",
  "            si texto[i+j] ≠ patrón[j]:",
  "                salir",
  "        si no falló: encontrado en i",
];

const CODIGO_HASH = [
  "h ← 0",
  "para cada letra c:",
  "    h ← (h × B + c) mod M",
  "devolver h",
];

export const CODIGO_MOVER = [
  "peso ← B^(L − 1) mod M",
  "función mover(h, sale, entra):",
  "    h ← h − sale × peso",
  "    h ← h × B",
  "    h ← h + entra",
  "    devolver h mod M",
];

type FilaRejilla = Rejilla["filas"][number];

const contador = (v: number, nombre: string, ancho = 3): Numero => ({
  nombre,
  ancho,
  cifras: cifrasDe(v),
});

function pasosPosicion(
  texto: string,
  patron: string,
  i: number,
  previas: number,
  porLetra: boolean,
): PasoRodante[] {
  const pasos: PasoRodante[] = [];
  const tonos: Record<number, TonoLetra> = {};
  const L = patron.length;
  const base = (j: number, cuenta: number) => ({
    codigo: CODIGO_INGENUA,
    activa: 4,
    datos: [
      { nombre: "posición", valor: String(i) },
      { nombre: "letras del texto", valor: String(texto.length) },
    ],
    numero: contador(previas + cuenta, "comparaciones de letras"),
    tira: {
      letras: texto,
      ventana: i,
      largo: L,
      patron,
      cursor: j,
      tonos: { ...tonos },
    },
  });
  let j = 0;
  for (; j < L; j++) {
    const igual = texto[i + j] === patron[j];
    tonos[i + j] = igual ? "bien" : "mal";
    if (porLetra)
      pasos.push({
        ...base(j, j + 1),
        texto: igual
          ? `${texto[i + j]} = ${patron[j]}: esta letra coincide, sigue con la siguiente.`
          : `${texto[i + j]} ≠ ${patron[j]}: esta posición falla, tras ${j + 1} comparaciones.`,
      });
    if (!igual) break;
  }
  const hechas = Math.min(j + 1, L);
  if (!porLetra)
    pasos.push({
      ...base(hechas - 1, hechas),
      texto:
        j === L
          ? `En la posición ${i} coinciden las ${L} letras: aquí está el patrón.`
          : `Posición ${i}: ${hechas} ${hechas === 1 ? "comparación" : "comparaciones"} hasta fallar.`,
    });
  return pasos;
}

export function guionIngenua(): PasoRodante[] {
  const texto = "aaaaaaaaab";
  const patron = "aaab";
  const r = ingenua(texto, patron);
  const pasos: PasoRodante[] = [
    {
      texto: `Buscas ${patron} en ${texto}. Lo directo: pon el patrón en cada posición y compara letra a letra.`,
      codigo: CODIGO_INGENUA,
      activa: 1,
      numero: contador(0, "comparaciones de letras"),
      tira: { letras: texto, ventana: 0, largo: 4, patron },
    },
  ];
  let suma = 0;
  for (const intento of r.intentos) {
    const nuevos = pasosPosicion(texto, patron, intento.i, suma, intento.i < 1);
    if (intento.i === 1)
      nuevos[0] = {
        ...nuevos[0]!,
        texto:
          "Mover el patrón una letra obliga a leer otra vez casi las mismas letras: 4 comparaciones más.",
        predice: {
          enunciado: "¿cuántas comparaciones gastará la posición 1?",
          respuesta: 4,
          opciones: opciones([1, 2, 3, 4]),
          pista:
            "Las tres primeras letras del patrón coinciden también aquí: falla la cuarta.",
        },
      };
    pasos.push(...nuevos);
    suma += intento.comparaciones;
  }
  const normal = "elmapadeltesoro";
  const buscado = "tesoro";
  const otro = ingenua(normal, buscado);
  const final = pasos.at(-1)!;
  pasos.push({
    ...final,
    texto: `${r.comparaciones} comparaciones para un texto de 10 letras. El contador creció casi 3 veces más que el texto.`,
    activa: 6,
  });
  pasos.push({
    texto: `Con un texto normal va mucho mejor: casi todas las posiciones fallan en la primera letra. Aquí son ${otro.comparaciones} comparaciones, y ${otro.encontrados.length} coincidencia.`,
    codigo: CODIGO_INGENUA,
    activa: 4,
    numero: contador(otro.comparaciones, "comparaciones de letras"),
    tira: {
      letras: normal,
      ventana: otro.encontrados[0]!,
      largo: buscado.length,
      patron: buscado,
    },
  });
  pasos.push({
    texto: `Con textos repetitivos, como el ADN, que solo tiene 4 letras, reaparece el caso malo. Con un millón de letras y un patrón de mil son ${mil(1_000_000 * 1000)} comparaciones.`,
    codigo: CODIGO_INGENUA,
    activa: 3,
    numero: contador(1_000_000 * 1000, "comparaciones de letras", 10),
    datos: [
      { nombre: "letras del texto", valor: mil(1_000_000) },
      { nombre: "letras del patrón", valor: mil(1000) },
    ],
    tira: { letras: "acgtacgtacgtacgtacgt", ventana: 0, largo: 8 },
  });
  pasos.push({
    texto:
      "Lo caro es repetir: cada posición lee letras que ya viste. Comparar dos números, en cambio, es un solo paso. Vamos a resumir la ventana en un número.",
    codigo: CODIGO_INGENUA,
    activa: 2,
    numero: {
      ...contador(0, "un solo número para toda la ventana"),
      cifras: [{ id: "d1", c: "?" }],
    },
    tira: { letras: "aaaaaaaaab", ventana: 0, largo: 4 },
  });
  return pasos;
}

function pasoPeso(
  letras: string,
  pesos: readonly number[],
  valorTotal: number,
  texto: string,
  extra: Partial<PasoRodante> = {},
): PasoRodante {
  return {
    texto,
    codigo: [
      "valor ← 0",
      "para cada cifra c, con su peso:",
      "    valor ← valor + c × peso",
    ],
    activa: 2,
    numero: contador(valorTotal, "valor", 3),
    tira: { letras, valores: [...letras].some(esMinuscula) },
    estaciones: [...letras].map((l, k) => ({
      nombre: `${l} pesa ${pesos[k]}`,
      cuenta: `${valor(l)} × ${pesos[k]} = ${valor(l) * pesos[k]!}`,
    })),
    ...extra,
  };
}

export function guionCifras(): PasoRodante[] {
  const pesos = [100, 10, 1];
  return [
    pasoPeso(
      "352",
      pesos,
      352,
      "Ya lo haces sin pensarlo. Las cifras 3, 5 y 2 no se suman: cada una pesa según su lugar.",
    ),
    pasoPeso(
      "235",
      pesos,
      235,
      "Las mismas cifras en otro orden son otro número. El lugar guarda el orden.",
    ),
    pasoPeso(
      "ab",
      [10, 1],
      12,
      "Con las letras se hace igual. Dale a cada letra un número, a = 1, b = 2, y léelas como cifras: ab vale 12.",
      {
        tira: { letras: "ab", valores: true },
      },
    ),
    pasoPeso(
      "ba",
      [10, 1],
      21,
      "ba vale 21. Cada lugar pesa 10 veces el siguiente, y ese 10 se llama base.",
      {
        predice: {
          enunciado: "¿cuánto vale ba, con a = 1 y b = 2?",
          respuesta: 21,
          opciones: opciones([3, 12, 21]),
          pista: "La b va delante: pesa 10.",
        },
      },
    ),
    {
      texto:
        "Si solo sumaras las letras, ab y ba darían lo mismo: 3. No podrías distinguirlas. Los pesos son los que recuerdan el orden.",
      codigo: ["suma ← 0", "para cada letra c:", "    suma ← suma + c"],
      activa: 2,
      numero: { ...contador(3, "suma sin pesos"), tono: "mal" },
      objetivo: { nombre: "suma de ba", valor: "3", igual: true },
      tira: { letras: "ab", valores: true },
      estaciones: [
        { nombre: "ab", cuenta: "1 + 2 = 3" },
        { nombre: "ba", cuenta: "2 + 1 = 3" },
      ],
    },
  ];
}

export function guionPolinomio(): PasoRodante[] {
  const B = 10;
  const M = 101;
  const largo = "holamundos";
  const filas = [1, 3, 6, 10].map((n) => {
    const v = numeroEntero(largo.slice(0, n), 256);
    return {
      clave: largo.slice(0, n),
      valor: `${v} · ${bitsDe(v)} bits`,
      ...(bitsDe(v) > 64 ? { tono: "mal" as const } : {}),
    };
  });
  const pasos: PasoRodante[] = [
    {
      texto:
        "Hay un problema. Con base 256, cada letra multiplica el número por 256. Una variable de la máquina guarda 64 bits, y a las 10 letras ya no cabe.",
      codigo: CODIGO_HASH,
      filas,
    },
    {
      texto:
        "La salida es quedarse solo con el resto de una división. 123 entre 101 da 1 y sobran 22: 123 mod 101 = 22. Al número que divide lo llamamos M, y conviene que sea primo, es decir, que solo se divida entre 1 y entre sí mismo.",
      codigo: CODIGO_HASH,
      activa: 2,
      numero: contador(22, "resto: siempre menor que M"),
      objetivo: { nombre: "número entero", valor: "123" },
      tira: { letras: "abc", valores: true },
    },
  ];
  const texto = "abc";
  let h = 0;
  [...texto].forEach((letra, k) => {
    const c = valor(letra);
    const por = h * B;
    const suma = por + c;
    const nuevo = suma % M;
    const estaciones: Estacion[] = [
      { nombre: `× ${B}`, cuenta: `${h} × ${B} = ${por}` },
      { nombre: `+ ${letra}`, cuenta: `${por} + ${c} = ${suma}` },
      {
        nombre: `mod ${M}`,
        cuenta: `${suma} mod ${M} = ${nuevo}`,
        activa: true,
      },
    ];
    pasos.push({
      texto:
        k < 2
          ? `Entra la ${letra}: multiplica lo que tenías por la base y suma ${c}. Aún no llega a ${M}: el resto es el mismo número.`
          : `123 pasa de ${M}, y el resto lo trae de vuelta: 22. Eso es el hash de abc, y se llama polinómico.`,
      codigo: CODIGO_HASH,
      activa: 2,
      numero: contador(nuevo, "h"),
      tira: {
        letras: texto,
        valores: true,
        ventana: 0,
        largo: k + 1,
        tonos: { [k]: "entra" },
      },
      estaciones,
      ...(k === 2
        ? {
            predice: {
              enunciado: "con h = 12, ¿cuánto vale h tras la c, módulo 101?",
              respuesta: 22,
              opciones: opciones([22, 23, 123]),
              pista: "12 × 10 + 3 es 123. Réstale 101.",
            },
          }
        : {}),
    });
    h = nuevo;
  });
  const cinco = "abcde";
  pasos.push({
    texto: `Puedes tomar el resto en cada letra, sin esperar al final: el resultado es el mismo y el número nunca crece. Con ${cinco}, 12345 mod 101 da ${12345 % M}, igual que paso a paso.`,
    codigo: CODIGO_HASH,
    activa: 3,
    numero: contador(hashDe(cinco, B, M), "h"),
    tira: { letras: cinco, valores: true, ventana: 0, largo: 5 },
    filas: [
      { clave: "resto al final", valor: `12345 mod ${M} = ${12345 % M}` },
      {
        clave: "resto en cada letra",
        valor: `${[1, 2, 3, 4, 5]
          .map((n) => hashDe(cinco.slice(0, n), B, M))
          .join(" → ")}`,
        tono: "oro",
      },
    ],
  });
  return pasos;
}

const letraDe = (texto: string, k: number) => texto[k]!;

export function estacionesDe(
  mv: Movida,
  sale: string,
  entra: string,
  b: number,
  m: number | undefined,
  hechas: number,
): Estacion[] {
  const lista: Estacion[] = [
    {
      nombre: `sale la ${sale}`,
      cuenta: mv.ajuste
        ? `${mv.antes} − ${mv.sale}·${mv.peso} + ${mv.ajuste} = ${mv.limpio}`
        : `${mv.antes} − ${mv.sale}·${mv.peso} = ${mv.limpio}`,
    },
    {
      nombre: `desplaza × ${b}`,
      cuenta: `${mv.limpio} × ${b} = ${mv.desplazado}`,
    },
    {
      nombre: `entra la ${entra}`,
      cuenta: `${mv.desplazado} + ${mv.entra} = ${mv.sumado}`,
    },
    ...(m
      ? [
          {
            nombre: `mod ${m}`,
            cuenta: `${mv.sumado} mod ${m} = ${mv.despues}`,
          },
        ]
      : []),
  ];
  return lista.map((e, k) => ({
    ...e,
    cuenta: k < hechas ? e.cuenta : "·",
    activa: k === hechas - 1,
  }));
}

const cifrasDeVentana = (texto: string, i: number, L: number) =>
  Array.from({ length: L }, (_, k) => ({
    id: `l${i + k}`,
    c: String(valor(texto[i + k]!)),
  }));

interface Mover {
  texto: string;
  i: number;
  L: number;
  b: number;
  m?: number;
  h: number;
  nombre?: string;
  datos?: PasoRodante["datos"];
  objetivo?: PasoRodante["objetivo"];
}

export function pasosMover(o: Mover): PasoRodante[] {
  const { texto, i, L, b, m, h } = o;
  const peso = pesoDe(b, L, m);
  const sale = letraDe(texto, i);
  const entra = letraDe(texto, i + L);
  const mv = mover(h, valor(sale), valor(entra), b, peso, m);
  const nombre = o.nombre ?? "hash de la ventana";
  const comun = (fila: number, hechas: number) => ({
    codigo: CODIGO_MOVER,
    activa: fila,
    ...(o.datos ? { datos: o.datos } : {}),
    ...(o.objetivo ? { objetivo: o.objetivo } : {}),
    estaciones: estacionesDe(mv, sale, entra, b, m, hechas),
  });
  const ancho = m ? 3 : L + 1;
  const digitos = m ? undefined : cifrasDeVentana(texto, i, L);
  const pasos: PasoRodante[] = [
    {
      ...comun(2, 1),
      texto: mv.ajuste
        ? `Sale la ${sale}, que aquí pesa ${mv.sale} × ${mv.peso} = ${mv.quita}. ${mv.antes} − ${mv.quita} sería ${mv.resta}: un negativo. Se suma ${mv.ajuste}, múltiplo de ${m}, y el resto no cambia.`
        : `Sale la ${sale}. Pesaba ${mv.sale} × ${mv.peso} = ${mv.quita}: se resta y queda ${mv.limpio}.`,
      numero: {
        nombre,
        ancho,
        cifras: digitos
          ? digitos.map((d, k) => (k ? d : { ...d, sale: true }))
          : cifrasDe(mv.limpio),
      },
      tira: {
        letras: texto,
        valores: true,
        ventana: i + 1,
        largo: L - 1,
        tonos: { [i]: "sale" },
      },
    },
    {
      ...comun(3, 2),
      texto: `Las letras que quedan deben pesar más, porque cada una sube un lugar. Multiplicar por ${b} las sube a todas a la vez: ${mv.desplazado}.`,
      numero: {
        nombre,
        ancho,
        cifras: digitos
          ? [...digitos.slice(1), { id: `l${i + L}`, c: "0" }]
          : cifrasDe(mv.desplazado),
      },
      tira: { letras: texto, valores: true, ventana: i + 1, largo: L - 1 },
    },
    {
      ...comun(4, 3),
      texto: `Entra la ${entra}, en el lugar de las unidades: se suma ${mv.entra}${m ? `. Van ${mv.sumado}.` : ` y la ventana vale ${mv.despues}. Sin volver a leer nada.`}`,
      numero: {
        nombre,
        ancho,
        cifras: digitos
          ? cifrasDeVentana(texto, i + 1, L)
          : cifrasDe(mv.sumado),
      },
      tira: {
        letras: texto,
        valores: true,
        ventana: i + 1,
        largo: L,
        tonos: { [i + L]: "entra" },
      },
    },
  ];
  if (m)
    pasos.push({
      ...comun(5, 4),
      texto: `${mv.sumado} mod ${m} = ${mv.despues}. Compruébalo directo: ${texto.slice(i + 1, i + 1 + L)} es ${hashDe(texto.slice(i + 1, i + 1 + L), b)}, y su resto es ${hashDe(texto.slice(i + 1, i + 1 + L), b, m)}.`,
      numero: { nombre, ancho, cifras: cifrasDe(mv.despues) },
      tira: { letras: texto, valores: true, ventana: i + 1, largo: L },
    });
  return pasos;
}

export function guionMover(): PasoRodante[] {
  const texto = "abcdcbadefgfedhi";
  const L = 3;
  const b = 10;
  const datos = (movidas: number) => [
    { nombre: "movimientos", valor: String(movidas) },
    { nombre: "releídas", valor: "0", activa: true },
    { nombre: "sin rodar", valor: String(movidas * L) },
  ];
  const pasos: PasoRodante[] = [
    {
      texto:
        "La ventana mira 3 letras seguidas: abc vale 123. Ahora avanza una letra. ¿Hay que volver a leerlas? Mira las estaciones.",
      codigo: CODIGO_MOVER,
      activa: 0,
      datos: datos(0),
      numero: {
        nombre: "hash de la ventana",
        ancho: L + 1,
        cifras: cifrasDeVentana(texto, 0, L),
      },
      tira: { letras: texto, valores: true, ventana: 0, largo: L },
      estaciones: estacionesDe(
        mover(123, 1, 4, b, 100),
        "a",
        "d",
        b,
        undefined,
        0,
      ),
    },
  ];
  let h = 123;
  const detalladas = 3;
  for (let i = 0; i + L < texto.length; i++) {
    const nuevos = pasosMover({ texto, i, L, b, h, datos: datos(i) });
    const fin = nuevos.at(-1)!;
    const siguiente = hashDe(texto.slice(i + 1, i + 1 + L), b);
    if (i === 1)
      nuevos[0] = {
        ...nuevos[0]!,
        predice: {
          enunciado: "toca en la tira la letra que sale.",
          respuesta: i,
          pista: "Es la primera letra de la ventana.",
        },
      };
    if (i === 2)
      nuevos[nuevos.length - 1] = {
        ...fin,
        predice: {
          enunciado: `la ventana valía ${h}, sale la ${texto[i]} y entra la ${texto[i + L]}. ¿Cuánto vale ahora?`,
          respuesta: siguiente,
          opciones: opciones(
            [siguiente, siguiente + 1, (h % 100) * 100, h + 11].sort(
              (x, y) => x - y,
            ),
          ),
          pista: `Quita el ${h - (h % 100)}, multiplica por 10 y suma la letra nueva.`,
        },
      };
    if (i < detalladas) pasos.push(...nuevos);
    else if (i < 8)
      pasos.push({
        ...fin,
        activa: 5,
        estaciones: fin.estaciones!.map((e) => ({ ...e, activa: false })),
        datos: datos(i + 1),
        texto: `${texto.slice(i, i + L)} → ${texto.slice(i + 1, i + 1 + L)}: las tres operaciones y nada más. ${h} pasa a ${siguiente}.`,
      });
    h = siguiente;
    if (i === 7) break;
  }
  const fin = pasos.at(-1)!;
  pasos.push({
    ...fin,
    texto:
      "Cada movimiento son tres operaciones, sea cual sea el largo de la ventana. Por eso pasar de una ventana a la siguiente cuesta O(1), un costo fijo. Este truco se llama hash rodante.",
    datos: datos(8),
  });
  return pasos;
}

export function guionPorque(): PasoRodante[] {
  const texto = "123456";
  const pasos: PasoRodante[] = [
    {
      texto:
        "Olvida las letras un momento. Tienes 1234 y quieres 2345. ¿Qué harías con un número de 4 cifras?",
      codigo: CODIGO_MOVER,
      numero: {
        nombre: "número",
        ancho: 5,
        cifras: cifrasDeVentana(texto, 0, 4),
      },
      tira: { letras: texto, ventana: 0, largo: 4 },
      estaciones: estacionesDe(
        mover(1234, 1, 5, 10, 1000),
        "1",
        "5",
        10,
        undefined,
        0,
      ).map((e) => ({ ...e, nombre: e.nombre.replace(" la", " el") })),
    },
    ...pasosMover({ texto, i: 0, L: 4, b: 10, h: 1234, nombre: "número" }).map(
      (p, k) => ({
        ...p,
        tira: { ...p.tira!, valores: false },
        estaciones: p.estaciones!.map((e) => ({
          ...e,
          nombre: e.nombre.replace(" la", " el"),
        })),
        texto: [
          "Quitas el 1 de los miles: 1234 − 1000 = 234.",
          "Corres todo un lugar a la izquierda: multiplicas por 10.",
          "Pones el 5 en las unidades: 2345. Es exactamente lo que hizo la ventana.",
        ][k]!,
      }),
    ),
  ];
  const fila = (nombre: string, ...t: string[]): FilaRejilla => ({
    nombre,
    celdas: t.map((x) => ({
      t: x,
      ...(x === "—" ? { tono: "tenue" as const } : {}),
    })),
  });
  const cabeza = fila("lugar", "B²", "B", "1");
  const h = fila("h", "c₀·B²", "c₁·B", "c₂");
  const fin = fila("h'", "c₁·B²", "c₂·B", "c₃");
  const oro = (f: FilaRejilla): FilaRejilla => ({
    ...f,
    celdas: f.celdas.map((c) => ({ ...c, tono: "oro" as const })),
  });
  const quita = fila("− c₀·B²", "—", "c₁·B", "c₂");
  const por = fila("× B", "c₁·B²", "c₂·B", "—");
  const mas = fila("+ c₃", "c₁·B²", "c₂·B", "c₃");
  const algebra = (texto: string, filas: FilaRejilla[], activa: number) => ({
    texto,
    codigo: CODIGO_MOVER,
    activa,
    rejilla: { filas: [cabeza, ...filas] },
  });
  pasos.push(
    algebra(
      "Ahora con letras cualesquiera. Una ventana de 3 es h = c₀·B² + c₁·B + c₂: cada letra con su peso.",
      [h, fin],
      1,
    ),
    algebra(
      "Quita lo que pesaba la primera letra. Queda c₁·B + c₂.",
      [h, oro(quita)],
      2,
    ),
    algebra(
      "Multiplica por B: cada término sube un lugar.",
      [h, quita, oro(por)],
      3,
    ),
    {
      ...algebra(
        "Suma la letra nueva. La última fila es igual a h': no hay ninguna aproximación, la fórmula es álgebra.",
        [h, quita, por, oro(mas), fin],
        4,
      ),
      predice: {
        enunciado: "tras multiplicar por B, ¿qué falta para llegar a h'?",
        respuesta: "c₃",
        opciones: opciones(["c₀", "c₃", "B²"]),
        pista: "Falta el lugar de las unidades: lo ocupa la letra que entra.",
      },
    },
  );
  const M = 13;
  const conMod = hashDe("1234", 10, M);
  const mv = mover(conMod, 1, 5, 10, pesoDe(10, 4, M), M);
  pasos.push({
    texto: `Y sigue valiendo con restos, porque sumar, restar y multiplicar se pueden hacer con restos sin cambiar el resultado. 2345 mod ${M} da ${2345 % M}, y mover desde el resto ${conMod} también.`,
    codigo: CODIGO_MOVER,
    activa: 5,
    numero: contador(mv.despues, `2345 mod ${M}`),
    filas: [
      { clave: "todo el número", valor: `2345 mod ${M} = ${2345 % M}` },
      {
        clave: "moviendo con restos",
        valor: `${conMod} → ${mv.limpio} → ${mv.desplazado} → ${mv.sumado} → ${mv.despues}`,
        tono: "oro",
      },
    ],
  });
  return pasos;
}

export function guionModulo(): PasoRodante[] {
  const texto = "abcbcd";
  const patron = "bcd";
  const b = 10;
  const m = 13;
  const L = 3;
  const peso = pesoDe(b, L, m);
  const hp = hashDe(patron, b, m);
  const objetivo = (h: number) => ({
    nombre: `hash de ${patron}`,
    valor: String(hp),
    igual: h === hp,
  });
  const datos = (movidas: number) => [
    { nombre: "movimientos", valor: String(movidas) },
    { nombre: "peso de la primera", valor: `100 mod ${m} = ${peso}` },
  ];
  let h = hashDe(texto.slice(0, L), b, m);
  const pasos: PasoRodante[] = [
    {
      texto: `Buscamos ${patron} en ${texto}, con B = 10 y M = 13. Antes de empezar: la primera letra pesa 100, y 100 mod 13 = ${peso}. Basta calcularlo una vez.`,
      codigo: CODIGO_MOVER,
      activa: 0,
      datos: datos(0),
      tira: { letras: texto, valores: true },
    },
    {
      texto: `El patrón vale 234, y 234 mod 13 = ${hp}. La primera ventana, abc, vale 123, y 123 mod 13 = ${h}. ${h} no es ${hp}: seguro que no es esta.`,
      codigo: CODIGO_MOVER,
      activa: 1,
      datos: datos(0),
      numero: {
        nombre: "hash de la ventana",
        ancho: 3,
        cifras: cifrasDe(h),
      },
      objetivo: objetivo(h),
      tira: { letras: texto, valores: true, ventana: 0, largo: L },
    },
  ];
  for (let i = 0; i + L < texto.length; i++) {
    const nuevos = pasosMover({
      texto,
      i,
      L,
      b,
      m,
      h,
      datos: datos(i + 1),
      objetivo: { nombre: `hash de ${patron}`, valor: String(hp) },
    });
    const siguiente = hashDe(texto.slice(i + 1, i + 1 + L), b, m);
    const fin = nuevos.at(-1)!;
    nuevos[nuevos.length - 1] = {
      ...fin,
      objetivo: objetivo(siguiente),
      ...(i === 2
        ? {
            predice: {
              enunciado: `van ${mover(h, valor(texto[i]!), valor(texto[i + L]!), b, peso, m).sumado}. Módulo 13, ¿cuánto da?`,
              respuesta: siguiente,
              opciones: opciones([0, 1, 4, 11]),
              pista: "13 × 8 = 104.",
            },
          }
        : {}),
    };
    pasos.push(...nuevos);
    h = siguiente;
  }
  const { predice: _resuelta, ...ultimo } = pasos.at(-1)!;
  pasos.push({
    ...ultimo,
    texto:
      "Coinciden. Se comparan las letras: bcd = bcd. Encontrado en la posición 3, con 3 movimientos y una sola comparación completa de letras.",
    numero: { ...ultimo.numero!, tono: "bien" },
    tira: {
      letras: texto,
      valores: true,
      ventana: 3,
      largo: L,
      patron,
      tonos: { 3: "bien", 4: "bien", 5: "bien" },
    },
    estaciones: [],
  });
  return pasos;
}
