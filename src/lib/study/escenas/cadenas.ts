import type { PasoDeEscena } from "./alg-pregunta";

export const LARGO_TEXTO = 20;
export const LARGO_PATRON = 8;

export type LecturaPalabra =
  { ok: true; palabra: string } | { ok: false; error: string };
export type LecturaBusqueda =
  { ok: true; t: string; p: string } | { ok: false; error: string };

const LETRAS = /^[\p{L}\p{N}]+$/u;

export function leerPalabra(
  texto: string,
  min: number,
  max: number,
): LecturaPalabra {
  const palabra = texto.trim().toLowerCase();
  if (!LETRAS.test(palabra))
    return { ok: false, error: "Usa solo letras o cifras, sin espacios." };
  if ([...palabra].length < min)
    return { ok: false, error: `Escribe al menos ${min} letras.` };
  if ([...palabra].length > max)
    return { ok: false, error: `Caben hasta ${max} letras.` };
  return { ok: true, palabra };
}

export function leerBusqueda(
  texto: string,
  largoTexto = LARGO_TEXTO,
  largoPatron = LARGO_PATRON,
): LecturaBusqueda {
  const trozos = texto
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.length !== 2)
    return {
      ok: false,
      error: "Escribe el texto y el patrón, separados por una coma.",
    };
  const [t, p] = trozos as [string, string];
  if (!LETRAS.test(t) || !LETRAS.test(p))
    return { ok: false, error: "Usa solo letras o cifras." };
  if (t.length > largoTexto)
    return { ok: false, error: `El texto llega hasta ${largoTexto} letras.` };
  if (p.length > largoPatron)
    return { ok: false, error: `El patrón llega hasta ${largoPatron} letras.` };
  if (p.length > t.length)
    return { ok: false, error: "El patrón no cabe en ese texto." };
  return { ok: true, t, p };
}

export function tablaContando(p: string) {
  const f = new Array<number>(p.length).fill(0);
  let k = 0;
  let comparaciones = 0;
  for (let i = 1; i < p.length; i += 1) {
    comparaciones += 1;
    while (k > 0 && p[i] !== p[k]) {
      k = f[k - 1]!;
      comparaciones += 1;
    }
    if (p[i] === p[k]) k += 1;
    f[i] = k;
  }
  return { f, comparaciones };
}

export const tablaDeBordes = (p: string) => tablaContando(p).f;

export function bordesDe(s: string): number[] {
  const bordes: number[] = [];
  for (let l = s.length - 1; l >= 1; l -= 1)
    if (s.slice(0, l) === s.slice(s.length - l)) bordes.push(l);
  return bordes;
}

export interface Resultado {
  apariciones: number[];
  comparaciones: number;
}

export function buscarObvio(t: string, p: string): Resultado {
  const apariciones: number[] = [];
  let comparaciones = 0;
  for (let s = 0; s <= t.length - p.length; s += 1) {
    let k = 0;
    while (k < p.length) {
      comparaciones += 1;
      if (t[s + k] !== p[k]) break;
      k += 1;
    }
    if (k === p.length) apariciones.push(s);
  }
  return { apariciones, comparaciones };
}

export function buscarKmp(t: string, p: string): Resultado {
  const f = tablaDeBordes(p);
  const apariciones: number[] = [];
  let comparaciones = 0;
  let j = 0;
  for (let i = 0; i < t.length; i += 1) {
    comparaciones += 1;
    while (j > 0 && t[i] !== p[j]) {
      j = f[j - 1]!;
      comparaciones += 1;
    }
    if (t[i] === p[j]) j += 1;
    if (j === p.length) {
      apariciones.push(i - j + 1);
      j = f[j - 1]!;
    }
  }
  return { apariciones, comparaciones };
}

export function mayorPrefijoEn(t: string, p: string, i: number): number {
  for (let l = Math.min(p.length, i + 1); l >= 1; l -= 1)
    if (t.slice(i - l + 1, i + 1) === p.slice(0, l)) return l;
  return 0;
}

export type FaseBusqueda =
  | "inicio"
  | "compara"
  | "sube"
  | "cero"
  | "falla"
  | "cae"
  | "anota"
  | "sigue"
  | "fin";

export interface PasoBusqueda extends PasoDeEscena {
  fase: FaseBusqueda;
  t: string;
  p: string;
  f: readonly number[];
  s: number;
  i: number;
  j: number;
  marca?: "igual" | "distinta";
  lecturas: readonly number[];
  comparaciones: number;
  retrocesos: number;
  subidas: number;
  bajadas: number;
  apariciones: readonly number[];
  mayorPrefijo?: number;
}

export type Grano = "letra" | "posicion";

export function trazarObvio(
  t: string,
  p: string,
  grano: Grano,
  preguntar = false,
): PasoBusqueda[] {
  const n = t.length;
  const m = p.length;
  const pasos: PasoBusqueda[] = [];
  const lecturas = new Array<number>(n).fill(0);
  const apariciones: number[] = [];
  const total = buscarObvio(t, p).comparaciones;
  let comparaciones = 0;
  let retrocesos = 0;
  let anterior = 0;
  let preguntada = !preguntar;

  const foto = (
    fase: FaseBusqueda,
    s: number,
    k: number,
    texto: string,
    extra: Partial<PasoBusqueda> = {},
  ) => {
    const i = Math.min(n - 1, s + k);
    pasos.push({
      fase,
      t,
      p,
      f: [],
      s,
      i,
      j: k,
      lecturas: [...lecturas],
      comparaciones,
      retrocesos,
      subidas: 0,
      bajadas: 0,
      apariciones: [...apariciones],
      texto,
      ...extra,
    });
  };

  foto(
    "inicio",
    0,
    0,
    `Patrón en la posición 0, sobre el principio del texto.`,
  );
  for (let s = 0; s <= n - m; s += 1) {
    let k = 0;
    while (k < m) {
      comparaciones += 1;
      lecturas[s + k]! += 1;
      if (s + k < anterior) retrocesos += 1;
      anterior = s + k;
      const igual = t[s + k] === p[k];
      if (grano === "letra" || !igual) {
        const pide = !preguntada && !igual && k >= 2 && grano === "letra";
        if (pide) preguntada = true;
        foto(
          "compara",
          s,
          k,
          grano === "posicion"
            ? `Posición ${s}: ${k} ${k === 1 ? "letra coincide" : "letras coinciden"} y falla la siguiente. ${k + 1} ${k === 0 ? "comparación" : "comparaciones"}.`
            : igual
              ? `t[${s + k}] y p[${k}] son ${t[s + k]}: coinciden.`
              : `t[${s + k}] es ${t[s + k]} y p[${k}] es ${p[k]}: falla. Toda la posición ${s} se descarta.`,
          {
            marca: igual ? "igual" : "distinta",
            ...(pide
              ? {
                  pregunta: {
                    texto: `Falló con ${k} letras iguales. ¿En qué posición del texto prueba ahora el método obvio?`,
                    opciones: [String(s + 1), String(s + k)],
                    respuesta: String(s + 1),
                    pista:
                      "Este método prueba todas las posiciones, una por una, y no recuerda nada.",
                  },
                }
              : {}),
          },
        );
        if (grano === "posicion" && !preguntada && s === 2 && n - m >= 4) {
          preguntada = true;
          pasos[pasos.length - 1]!.pregunta = {
            texto: `Van ${comparaciones} comparaciones en 3 posiciones, y quedan ${n - m - 2}. ¿Cuántas habrá al terminar?`,
            opciones: [...new Set([total, n, Math.ceil(total / 2)])].map(
              String,
            ),
            respuesta: String(total),
            pista: "Mira cuánto costó cada posición y multiplica.",
          };
        }
      }
      if (!igual) break;
      k += 1;
    }
    if (k === m) {
      apariciones.push(s);
      foto(
        "anota",
        s,
        m - 1,
        `Coinciden las ${m} letras: el patrón aparece en la posición ${s}.`,
        { marca: "igual", j: m },
      );
    }
  }
  foto(
    "fin",
    Math.max(0, n - m),
    m - 1,
    `Fin. ${comparaciones} comparaciones, y n × m = ${n * m}. La lectura volvió atrás ${retrocesos} ${retrocesos === 1 ? "vez" : "veces"}.`,
    { j: 0 },
  );
  return pasos;
}

export type VarianteKmp =
  "correcta" | "reinicia-al-fallar" | "reinicia-al-encontrar";

export function trazarKmp(
  t: string,
  p: string,
  variante: VarianteKmp = "correcta",
  preguntar = false,
): PasoBusqueda[] {
  const n = t.length;
  const m = p.length;
  const f = tablaDeBordes(p);
  const pasos: PasoBusqueda[] = [];
  const lecturas = new Array<number>(n).fill(0);
  const apariciones: number[] = [];
  let j = 0;
  let comparaciones = 0;
  let subidas = 0;
  let bajadas = 0;
  let preguntada = !preguntar;

  const foto = (
    fase: FaseBusqueda,
    i: number,
    s: number,
    texto: string,
    extra: Partial<PasoBusqueda> = {},
  ) =>
    pasos.push({
      fase,
      t,
      p,
      f,
      s,
      i,
      j,
      lecturas: [...lecturas],
      comparaciones,
      retrocesos: 0,
      subidas,
      bajadas,
      apariciones: [...apariciones],
      texto,
      ...extra,
    });

  foto(
    "inicio",
    0,
    0,
    `Ninguna letra coincide aún: j = 0. i recorrerá el texto de ${n} letras.`,
  );
  for (let i = 0; i < n; i += 1) {
    let igual: boolean;
    while (true) {
      comparaciones += 1;
      lecturas[i]! += 1;
      igual = t[i] === p[j];
      if (igual) break;
      if (j === 0) {
        foto(
          "cero",
          i,
          i,
          `t[${i}] es ${t[i]} y p[0] es ${p[0]}: no hay nada que aprovechar. i avanza.`,
          { marca: "distinta", mayorPrefijo: mayorPrefijoEn(t, p, i) },
        );
        break;
      }
      const opciones = [...new Set([f[j - 1]!, 0, j - 1])].sort(
        (a, b) => a - b,
      );
      const pide =
        !preguntada && variante === "correcta" && opciones.length > 1;
      if (pide) preguntada = true;
      foto(
        "falla",
        i,
        i - j,
        `t[${i}] es ${t[i]} y p[${j}] es ${p[j]}: falla con j = ${j}. i no se mueve.`,
        {
          marca: "distinta",
          ...(pide
            ? {
                pregunta: {
                  texto: `Coincidían ${j} letras y falla. Con f[${j - 1}] = ${f[j - 1]}, ¿a cuánto cae j?`,
                  opciones: opciones.map(String),
                  respuesta: String(f[j - 1]),
                  pista: `j cae a f[j − 1]: el mayor borde de las ${j} letras que coincidían.`,
                },
              }
            : {}),
        },
      );
      const antes = j;
      j = variante === "reinicia-al-fallar" ? 0 : f[j - 1]!;
      bajadas += 1;
      foto(
        "cae",
        i,
        i - j,
        variante === "reinicia-al-fallar"
          ? `Error: j vuelve a 0 sin mirar la tabla, y se tira lo que ya coincidía.`
          : `j cae de ${antes} a f[${antes - 1}] = ${j}. El patrón se desliza y sus ${j} primeras letras siguen encajando.`,
      );
    }
    if (igual) {
      j += 1;
      subidas += 1;
      foto(
        "sube",
        i,
        i - j + 1,
        `t[${i}] y p[${j - 1}] son ${t[i]}: j sube a ${j}.`,
        { marca: "igual", mayorPrefijo: mayorPrefijoEn(t, p, i) },
      );
    }
    if (j === m) {
      const inicio = i - m + 1;
      apariciones.push(inicio);
      foto(
        "anota",
        i,
        inicio,
        `j = ${m}: el patrón aparece en ${i} − ${m} + 1 = ${inicio}.`,
        { mayorPrefijo: mayorPrefijoEn(t, p, i) },
      );
      j = variante === "reinicia-al-encontrar" ? 0 : f[m - 1]!;
      bajadas += 1;
      foto(
        "sigue",
        i,
        i + 1 - j,
        variante === "reinicia-al-encontrar"
          ? `Error: j vuelve a 0, y se pierde una aparición que empiece dentro de esta.`
          : `j cae a f[${m - 1}] = ${j} para no perder una aparición solapada.`,
      );
    }
  }
  const reales = buscarKmp(t, p).apariciones.length;
  foto(
    "fin",
    n - 1,
    Math.max(0, n - j),
    variante !== "correcta" && apariciones.length < reales
      ? `Encontró ${apariciones.length} de ${reales}: el error perdió ${reales - apariciones.length}.`
      : `Fin: ${comparaciones} comparaciones para ${n} letras, y i nunca retrocedió.`,
  );
  return pasos;
}

export type TonoLetra = "igual" | "distinta";

export interface PasoEncaje extends PasoDeEscena {
  fase: "leido" | "prueba" | "borde";
  p: string;
  leidas: number;
  d: number;
  marcas: readonly TonoLetra[];
  encaja: boolean;
  borde: number;
}

export function trazarEncaje(p: string): PasoEncaje[] {
  const leidas = p.length - 1;
  const leido = p.slice(0, leidas);
  const pasos: PasoEncaje[] = [
    {
      fase: "leido",
      p,
      leidas,
      d: 0,
      marcas: [],
      encaja: false,
      borde: 0,
      texto: `Coincidieron ${leidas} letras, ${leido}, y falló la siguiente. Sabes lo que hay en el texto sin volver a mirarlo.`,
    },
  ];
  for (let d = 1; d <= leidas; d += 1) {
    const marcas: TonoLetra[] = [];
    for (let k = d; k < leidas; k += 1)
      marcas.push(p[k - d] === p[k] ? "igual" : "distinta");
    const encaja = marcas.every((m) => m === "igual");
    const borde = leidas - d;
    pasos.push({
      fase: "prueba",
      p,
      leidas,
      d,
      marcas,
      encaja,
      borde,
      texto: encaja
        ? borde > 0
          ? `Deslizando ${d}, las ${borde} primeras letras caen sobre letras iguales. Encaja.`
          : `Deslizando ${d} ya no queda nada encima de lo leído: se empieza de cero.`
        : `Deslizando ${d}, alguna letra del patrón choca con lo leído. Es imposible que aparezca aquí.`,
      ...(d <= 2 && borde > 0
        ? {
            pregunta: {
              texto: `Desliza el patrón ${d} ${d === 1 ? "posición" : "posiciones"}. ¿Encaja con lo leído?`,
              opciones: ["Sí", "No"],
              respuesta: encaja ? "Sí" : "No",
              pista:
                "Compara cada letra del patrón con la que tiene justo encima.",
            },
          }
        : {}),
    });
    if (encaja) break;
  }
  const ultimo = pasos.at(-1)!;
  pasos.push({
    ...ultimo,
    fase: "borde",
    pregunta: undefined,
    texto:
      ultimo.borde > 0
        ? `El final ${leido.slice(leidas - ultimo.borde)} de lo leído es igual al principio del patrón. Se sigue en p[${ultimo.borde}], sin volver atrás en el texto.`
        : `Ningún final de lo leído es principio del patrón: se sigue en p[0], sin volver atrás en el texto.`,
  });
  return pasos;
}

export interface PasoBorde extends PasoDeEscena {
  fase: "inicio" | "prueba" | "fin";
  s: string;
  hasta: number;
  largo: number;
  iguales: boolean;
  bordes: readonly number[];
  f: readonly number[];
}

export function trazarBordes(s: string): PasoBorde[] {
  const n = s.length;
  const reales = bordesDe(s);
  const base = { s, hasta: n - 1, f: [] };
  const pasos: PasoBorde[] = [
    {
      ...base,
      fase: "inicio",
      largo: 0,
      iguales: false,
      bordes: [],
      texto: `Prueba cada largo, de mayor a menor. Arriba va el principio de ${s} y abajo el final.`,
    },
  ];
  const hallados: number[] = [];
  for (let l = n - 1; l >= 1; l -= 1) {
    const prefijo = s.slice(0, l);
    const sufijo = s.slice(n - l);
    const iguales = prefijo === sufijo;
    if (iguales) hallados.push(l);
    const repetido = !iguales && s.indexOf(sufijo) < n - l;
    pasos.push({
      ...base,
      fase: "prueba",
      largo: l,
      iguales,
      bordes: [...hallados],
      texto: iguales
        ? `${prefijo} es principio y final: es un borde de largo ${l}.`
        : repetido
          ? `${sufijo} se repite, pero no está al principio: repetirse no basta.`
          : `${prefijo} y ${sufijo} son distintos: no es borde.`,
      ...(l === n - 1 || l === reales[0]
        ? {
            pregunta: {
              texto: `¿El principio ${prefijo} es igual al final ${sufijo}?`,
              opciones: ["Sí", "No"],
              respuesta: iguales ? "Sí" : "No",
              pista: "Compáralos letra por letra, de izquierda a derecha.",
            },
          }
        : {}),
    });
  }
  pasos.push({
    ...base,
    fase: "fin",
    largo: reales[0] ?? 0,
    iguales: reales.length > 0,
    bordes: reales,
    texto: reales.length
      ? `Su mayor borde mide ${reales[0]}. Ese número dice cuánto se aprovecha tras un fallo.`
      : `${s} no tiene bordes: su mayor borde mide 0.`,
  });
  return pasos;
}

export function trazarTabla(p: string): PasoBorde[] {
  const f = tablaDeBordes(p);
  const vista = (i: number) =>
    f.slice(0, i).concat(new Array<number>(p.length - i).fill(-1));
  const pasos: PasoBorde[] = [];
  let preguntas = 0;
  f.forEach((largo, i) => {
    const prefijo = p.slice(0, i + 1);
    const pide = preguntas < 2 && largo > 0;
    if (pide) preguntas += 1;
    const opciones = [...new Set([largo, 0, largo + 1])].sort((a, b) => a - b);
    pasos.push({
      fase: "prueba",
      s: p,
      hasta: i,
      largo,
      iguales: largo > 0,
      bordes: [],
      f: vista(i + 1),
      texto: largo
        ? `El prefijo ${prefijo} tiene de mayor borde ${prefijo.slice(0, largo)}: f[${i}] = ${largo}.`
        : `El prefijo ${prefijo} no tiene borde: f[${i}] = 0.`,
      ...(pide
        ? {
            pregunta: {
              texto: `¿Cuánto mide el mayor borde de ${prefijo}?`,
              opciones: opciones.map(String),
              respuesta: String(largo),
              pista:
                "Busca el trozo más largo que sea principio y final de ese prefijo.",
            },
          }
        : {}),
    });
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    pregunta: undefined,
    texto: `La tabla está completa: f = [${f.join(", ")}]. Tras un fallo con j letras iguales, se mira f[j − 1].`,
  });
  return pasos;
}

export interface PasoCalculo extends PasoDeEscena {
  fase: "inicio" | "sube" | "falla" | "cae" | "cero" | "fin";
  p: string;
  i: number;
  k: number;
  s: number;
  marca?: "igual" | "distinta";
  f: readonly number[];
}

export function trazarCalculo(p: string): PasoCalculo[] {
  const m = p.length;
  const f = new Array<number>(m).fill(-1);
  f[0] = 0;
  const pasos: PasoCalculo[] = [];
  let k = 0;
  let preguntada = false;
  const foto = (
    fase: PasoCalculo["fase"],
    i: number,
    s: number,
    texto: string,
    extra: Partial<PasoCalculo> = {},
  ) => pasos.push({ fase, p, i, k, s, f: [...f], texto, ...extra });

  foto(
    "inicio",
    Math.min(1, m - 1),
    1,
    `f[0] = 0, porque un prefijo de una letra no tiene borde. Una copia del patrón se busca en el propio patrón.`,
  );
  for (let i = 1; i < m; i += 1) {
    while (k > 0 && p[i] !== p[k]) {
      const opciones = [...new Set([f[k - 1]!, 0, k - 1])].sort(
        (a, b) => a - b,
      );
      const pide = !preguntada && opciones.length > 1;
      if (pide) preguntada = true;
      foto(
        "falla",
        i,
        i - k,
        `p[${i}] es ${p[i]} y p[${k}] es ${p[k]}: falla con k = ${k}.`,
        {
          marca: "distinta",
          ...(pide
            ? {
                pregunta: {
                  texto: `Falla con k = ${k}. Con f[${k - 1}] = ${f[k - 1]}, ¿a cuánto cae k?`,
                  opciones: opciones.map(String),
                  respuesta: String(f[k - 1]),
                  pista: "Es la misma regla de la búsqueda: k cae a f[k − 1].",
                },
              }
            : {}),
        },
      );
      k = f[k - 1]!;
      foto("cae", i, i - k, `k cae a ${k}: la copia se desliza.`);
    }
    if (p[i] === p[k]) {
      k += 1;
      f[i] = k;
      foto(
        "sube",
        i,
        i - k + 1,
        `p[${i}] y p[${k - 1}] son ${p[i]}: k sube a ${k} y f[${i}] = ${k}.`,
        { marca: "igual" },
      );
    } else {
      f[i] = 0;
      foto(
        "cero",
        i,
        i,
        `p[${i}] es ${p[i]} y p[0] es ${p[0]}: distintas, así que f[${i}] = 0.`,
        { marca: "distinta" },
      );
    }
  }
  foto(
    "fin",
    m - 1,
    Math.max(1, m - k),
    `f = [${f.join(", ")}]. k se comporta como j en la búsqueda: el costo es O(m).`,
  );
  return pasos;
}

export interface FilaCadena {
  largo: number;
  encaja: boolean;
  enCadena: boolean;
}

export interface PasoCadena extends PasoDeEscena {
  p: string;
  f: readonly number[];
  filas: readonly FilaCadena[];
  fin: boolean;
}

export function trazarCadena(p: string): PasoCadena[] {
  const f = tablaDeBordes(p);
  const m = p.length;
  const cadena = new Set<number>();
  for (let l = m; l > 0; l = f[l - 1]!) cadena.add(l);
  cadena.add(0);
  const filas: FilaCadena[] = [{ largo: m, encaja: true, enCadena: true }];
  const pasos: PasoCadena[] = [
    {
      p,
      f,
      filas: [...filas],
      fin: false,
      texto: `Lo último leído es ${p}, así que j = ${m}. ¿Qué otros prefijos terminan en el mismo sitio? Se prueban todos.`,
    },
  ];
  for (let l = m - 1; l >= 0; l -= 1) {
    const encaja = p.slice(0, l) === p.slice(m - l);
    filas.push({ largo: l, encaja, enCadena: cadena.has(l) });
    pasos.push({
      p,
      f,
      filas: [...filas],
      fin: false,
      ...(l === m - 1 && l > 0
        ? {
            pregunta: {
              texto: `¿Las últimas ${l} letras leídas son ${p.slice(0, l)}?`,
              opciones: ["Sí", "No"],
              respuesta: encaja ? "Sí" : "No",
              pista: `Lee las últimas ${l} letras de ${p} y compáralas.`,
            },
          }
        : {}),
      texto:
        l === 0
          ? `El prefijo vacío siempre encaja: es el último candidato, j = 0.`
          : encaja
            ? `${p.slice(0, l)} termina ahí. Y la tabla llega a ${l}: es un borde del candidato anterior.`
            : `${p.slice(0, l)} no termina ahí. La tabla se lo salta, y no pierde nada.`,
    });
  }
  pasos.push({
    p,
    f,
    filas: [...filas],
    fin: true,
    texto: `Los que encajan son ${[...cadena].join(", ")}: justo lo que da saltar con f. El mientras prueba esos, del más largo al más corto, y no se salta ninguno.`,
  });
  return pasos;
}
