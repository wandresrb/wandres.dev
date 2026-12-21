import { opciones } from "./crecimiento-tipos";
import {
  hashRango,
  mismoAlReves,
  prefijos,
  repetidaMasLarga,
} from "./hashing-de-cadenas";
import { cifrasDe, type PasoRodante, type TonoLetra } from "./rodante-tipos";

const CODIGO_PREFIJOS = [
  "p[0] ← 0",
  "pot[0] ← 1",
  "para cada i:",
  "    p[i + 1] ← (p[i] × B + s[i]) mod M",
  "    pot[i + 1] ← pot[i] × B mod M",
  "función hash(a, b):",
  "    h ← p[b] − p[a] × pot[b − a]",
  "    devolver h mod M",
];

const rejillaPrefijos = (
  s: string,
  b: number,
  hechos: number,
  oro: readonly number[] = [],
) => {
  const { p, pot } = prefijos(s, b);
  const indices = Array.from({ length: s.length + 1 }, (_, k) => k);
  const celda = (t: string | number, k: number) => ({
    t: String(t),
    ...(oro.includes(k) ? { tono: "oro" as const } : {}),
  });
  return {
    filas: [
      {
        nombre: "i",
        celdas: indices.map((k) => ({ t: String(k), tono: "tenue" as const })),
      },
      {
        nombre: "s[i]",
        celdas: indices.map((k) => ({ t: s[k] ?? "" })),
      },
      {
        nombre: "p[i]",
        celdas: indices.map((k) => celda(k <= hechos ? p[k]! : "·", k)),
      },
      {
        nombre: `${b}^i`,
        celdas: indices.map((k) => ({
          t: k <= hechos ? String(pot[k]) : "·",
        })),
      },
    ],
  };
};

export function pasoRango(
  s: string,
  b: number,
  a: number,
  c: number,
): PasoRodante {
  const t = prefijos(s, b);
  const h = hashRango(t, a, c);
  const trozo = s.slice(a, c);
  return {
    texto: `s[${a} .. ${c}) es ${trozo}. Dos lecturas y una resta, sin mirar las letras: ${t.p[c]} − ${t.p[a]} · ${t.pot[c - a]} = ${h}.`,
    codigo: CODIGO_PREFIJOS,
    activa: 6,
    numero: {
      nombre: `hash de s[${a} .. ${c})`,
      ancho: 5,
      cifras: cifrasDe(h),
    },
    rejilla: rejillaPrefijos(s, b, s.length, [a, c]),
    estaciones: [
      {
        nombre: `p[${c}] − p[${a}] · ${b}^${c - a}`,
        cuenta: `${t.p[c]} − ${t.p[a]! * t.pot[c - a]!} = ${h}`,
        activa: true,
      },
    ],
  };
}

export function guionPrefijos(): PasoRodante[] {
  const s = "31415";
  const b = 10;
  const { p } = prefijos(s, b);
  const pasos: PasoRodante[] = [
    {
      texto:
        "Si tu ventana salta de un sitio a otro, ya no puedes rodar. Prepara dos tablas: p[i], el hash de las primeras i letras, y las potencias de la base. Es como una suma acumulada.",
      codigo: CODIGO_PREFIJOS,
      activa: 0,
      rejilla: rejillaPrefijos(s, b, 0),
    },
  ];
  for (let i = 0; i < s.length; i++)
    pasos.push({
      texto: `p[${i + 1}] = ${p[i]} × 10 + ${s[i]} = ${p[i + 1]}.`,
      codigo: CODIGO_PREFIJOS,
      activa: 3,
      numero: { nombre: `p[${i + 1}]`, ancho: 5, cifras: cifrasDe(p[i + 1]!) },
      rejilla: rejillaPrefijos(s, b, i + 1, [i + 1]),
    });
  return [
    ...pasos,
    {
      ...pasoRango(s, b, 1, 3),
      texto:
        "¿Cuánto vale s[1 .. 3), las letras 1 4? p[3] tiene 314. Le sobra el 3 de delante, que aquí pesa 100: 314 − 3 · 100 = 14. El corchete dice que incluye la posición 1 y deja fuera la 3.",
    },
    {
      ...pasoRango(s, b, 2, 4),
      predice: {
        enunciado: "¿cuánto vale s[2 .. 4), las letras 4 1?",
        respuesta: 41,
        opciones: opciones([14, 41, 141, 3141]),
        pista: "3141 − 31 · 100.",
      },
    },
    {
      ...pasoRango(s, b, 0, 4),
      texto:
        "Ahora elige tú a y b. Sea cual sea el trozo, son dos lecturas y una resta: O(1), tras preparar las tablas en O(n).",
    },
  ];
}

const TEXTO_LARGO = "elmagoabracadabrasonrioyabracadabradijo";
const B_SUB = 257;
const M_SUB = 1_000_003;

export function guionSubcadenas(): PasoRodante[] {
  const s = TEXTO_LARGO;
  const L = 6;
  const a = s.indexOf("abraca");
  const c = s.lastIndexOf("abraca");
  const otra = s.indexOf("sonrio");
  const t = prefijos(s, B_SUB, M_SUB);
  const hash = (k: number) => hashRango(t, k, k + L, M_SUB);
  const tonos = (x: number, y: number, tono: TonoLetra) =>
    Object.fromEntries(
      [x, y].flatMap((k) =>
        Array.from({ length: L }, (_, j) => [k + j, tono] as const),
      ),
    );
  const datos = [
    { nombre: "letras leídas al comparar", valor: "0", activa: true },
    { nombre: "preparar las tablas", valor: `${s.length} letras` },
  ];
  const tira = { letras: s, envuelta: true };
  const pasos: PasoRodante[] = [
    {
      texto: `Un texto de ${s.length} letras. Lo lees una sola vez para llenar p y las potencias. Desde ahí, ninguna pregunta vuelve a tocar las letras.`,
      codigo: CODIGO_PREFIJOS,
      activa: 3,
      datos,
      tira,
    },
    {
      texto: `¿Son iguales s[${a} .. ${a + L}) y s[${c} .. ${c + L})? Dos números: ${hash(a)} y ${hash(c)}. Coinciden. Si te juegas algo, se confirma una sola vez, letra a letra.`,
      codigo: CODIGO_PREFIJOS,
      activa: 6,
      datos,
      tira: { ...tira, tonos: tonos(a, c, "bien") },
      numero: {
        nombre: `hash de s[${a} .. ${a + L})`,
        ancho: 7,
        cifras: cifrasDe(hash(a)),
        tono: "bien",
      },
      objetivo: {
        nombre: `s[${c} .. ${c + L})`,
        valor: String(hash(c)),
        igual: true,
      },
    },
    {
      texto: `s[${a} .. ${a + L}) y s[${otra} .. ${otra + L}) dan números distintos: seguro que son distintas, sin leer una sola letra.`,
      codigo: CODIGO_PREFIJOS,
      activa: 6,
      datos,
      tira: { ...tira, tonos: tonos(a, otra, "mal") },
      numero: {
        nombre: `hash de s[${a} .. ${a + L})`,
        ancho: 7,
        cifras: cifrasDe(hash(a)),
      },
      objetivo: {
        nombre: `s[${otra} .. ${otra + L})`,
        valor: String(hash(otra)),
        igual: false,
      },
      predice: {
        enunciado:
          "dos trozos dan hashes distintos. ¿Necesitas mirar sus letras?",
        respuesta: "no",
        opciones: [
          { valor: "no", etiqueta: "No, ya son distintos" },
          { valor: "si", etiqueta: "Sí, para confirmar" },
        ],
        pista: "Dos cadenas iguales siempre dan el mismo hash.",
      },
    },
  ];
  const { predice: _resuelta, ...ultimo } = pasos.at(-1)!;
  return [
    ...pasos,
    {
      ...ultimo,
      texto:
        "Preparar cuesta O(n), una sola vez. Después, cada pregunta cuesta O(1), sea cual sea el largo de los trozos: comparar dos números.",
    },
  ];
}

export function guionRepetida(): PasoRodante[] {
  const s = "abracadabra";
  const r = repetidaMasLarga(s, B_SUB, M_SUB);
  const pasos: PasoRodante[] = [
    {
      texto:
        "Con esto salen problemas enteros. ¿Cuál es el trozo repetido más largo? Si hay uno de largo 4, también hay uno de 3. Eso permite probar largos con búsqueda binaria.",
      codigo: [
        "lo ← 0, hi ← n",
        "mientras hi − lo > 1:",
        "    L ← mitad entre lo y hi",
        "    si dos ventanas empatan: lo ← L",
        "    si no: hi ← L",
      ],
      activa: 0,
      tira: { letras: s },
    },
  ];
  for (const p of r.pruebas) {
    const k = p.hallada ? s.indexOf(p.hallada) : 0;
    const j = p.hallada ? s.lastIndexOf(p.hallada) : 0;
    pasos.push({
      ...pasos[0]!,
      texto: p.hallada
        ? `Largo ${p.largo}: los hashes de dos ventanas empatan, y es ${p.hallada}. La respuesta mide al menos ${p.largo}.`
        : `Largo ${p.largo}: guardas cada hash en una tabla y ninguno se repite. La respuesta es más corta.`,
      activa: p.hallada ? 3 : 4,
      numero: {
        nombre: "largo a prueba",
        ancho: 2,
        cifras: cifrasDe(p.largo),
        ...(p.hallada ? { tono: "bien" as const } : {}),
      },
      tira: {
        letras: s,
        ...(p.hallada
          ? {
              tonos: Object.fromEntries(
                [k, j].flatMap((x) =>
                  Array.from(
                    { length: p.largo },
                    (_, m) => [x + m, "bien"] as const,
                  ),
                ),
              ),
            }
          : {}),
      },
    });
  }
  const si = mismoAlReves("reconocer", B_SUB, M_SUB);
  const no = mismoAlReves("reconocen", B_SUB, M_SUB);
  pasos.push(
    {
      ...pasos.at(-1)!,
      texto: `Respuesta: ${r.mejor}, tras ${r.pruebas.length} pruebas de largo. Cada prueba cuesta O(n), y no hay que probar todos los largos.`,
      numero: {
        nombre: "largo",
        ancho: 2,
        cifras: cifrasDe(r.mejor.length),
        tono: "bien",
      },
    },
    {
      texto:
        "Otro: ¿una palabra se lee igual al revés? Se llama palíndromo. Compara su hash con el de su reversa, sin recorrerla letra a letra.",
      codigo: [
        "ida ← hash(s)",
        "vuelta ← hash(reversa de s)",
        "devolver ida = vuelta",
      ],
      activa: 2,
      filas: [
        {
          clave: "reconocer",
          valor: `${si.ida} = ${si.vuelta}`,
          tono: "bien",
        },
        {
          clave: "reconocen",
          valor: `${no.ida} ≠ ${no.vuelta}`,
          tono: "mal",
        },
      ],
    },
  );
  return pasos;
}
