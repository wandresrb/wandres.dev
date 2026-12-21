import { opciones } from "./crecimiento-tipos";
import {
  JUGUETE,
  SHA,
  buscarColision,
  caminoDe,
  construir,
  corto,
  diferencias,
  falsificarJuguete,
  pruebaDe,
  raizDe,
  sha256,
  verificar,
  type Posicion,
} from "./merkle";
import {
  fotoDe,
  id,
  type OpcionesFoto,
  type PasoM,
  type Tono,
} from "./merkle-foto";
import { conCodigo, lineas, num } from "./persistente-foto";

export const TROZOS = ["sol", "mar", "pan", "luz", "río", "ave", "voz", "red"];

const COMPROBAR = [
  "función comprobar(archivo, publicado):",
  "    h ← sha256(archivo)",
  "    devolver h = publicado",
];

const JUGAR = [
  "función h(x):",
  "    devolver x módulo 100",
  "función nodo(a, b):",
  "    devolver h(a + b)",
];

const CONSTRUIR = [
  "función construir(trozos):",
  "    nivel ← [hash(t) para cada t en trozos]",
  "    mientras nivel tenga más de 1:",
  "        nivel ← [hash(a + b) para cada pareja a, b]",
  "    devolver nivel[0]              # la raíz",
];

const SUBIR = [
  "función verificar(trozo, hermanos, raiz):",
  "    h ← hash(trozo)",
  "    para cada hermano en hermanos:",
  "        h ← hash(h + hermano)      # en el orden que toque",
  "    devolver h = raiz",
];

const COMPARAR = [
  "función comparar(a, b):",
  "    si a.hash = b.hash: devolver   # rama idéntica",
  "    si a es hoja: anotar el trozo; devolver",
  "    comparar(a.izq, b.izq)",
  "    comparar(a.der, b.der)",
];

const tonosDe = (ps: readonly Posicion[], tono: Tono = "foco") =>
  Object.fromEntries(ps.map((p) => [id(p), tono])) as Record<string, Tono>;

const niveles = () => construir(TROZOS);
const publica = () => ({
  hash: raizDe(niveles()),
  rotulo: "raíz publicada",
  tono: "normal" as Tono,
});

const publica2 = (hash: string) => ({
  hash,
  rotulo: "publicado",
  tono: "normal" as Tono,
});

export const guionProblema = () => conCodigo(pasosProblema(), COMPROBAR);

function pasosProblema(): PasoM[] {
  const n = niveles();
  const falso = [...TROZOS];
  falso[3] = "lus";
  const base = { hasta: 0, compacta: true };
  return [
    {
      texto:
        "Descargas un archivo de 10 GB partido en trozos, y cada trozo te lo manda un desconocido. Aquí son 8 trozos, y cada uno es una palabra.",
      foto: fotoDe(TROZOS, n, base),
      datos: [{ nombre: "trozos", valor: "8" }],
    },
    {
      texto:
        "Uno de esos desconocidos te cambió una letra. Míralos: nada avisa. Y no tienes una copia buena con la que comparar.",
      foto: fotoDe(falso, n, base),
      datos: [{ nombre: "copia buena", valor: "no tienes", activa: true }],
    },
    {
      texto:
        "Dos preguntas. ¿Cómo compruebas que nadie cambió un byte, sin una copia buena? ¿Y cómo compruebas un solo trozo sin descargar todo?",
      foto: fotoDe(falso, n, { ...base, tonosTrozo: { 3: "foco" } }),
      tarjetas: [
        { titulo: "Todo el archivo", filas: [["pregunta", "¿está intacto?"]] },
        {
          titulo: "Un solo trozo",
          filas: [["pregunta", "¿es de verdad este?"]],
        },
      ],
    },
  ];
}

export const guionTodo = () => conCodigo(pasosTodo(), COMPROBAR);

function pasosTodo(): PasoM[] {
  const n = niveles();
  const todo = corto(TROZOS.join(""));
  const falso = [...TROZOS];
  falso[3] = "lus";
  const malo = corto(falso.join(""));
  const hasta = { hasta: 0, compacta: true };
  const foto = (
    trozos: readonly string[],
    hash: string,
    tono: Tono = "normal",
  ) => ({
    ...fotoDe(trozos, n, hasta),
    global: { hash, tono },
  });
  const entero = sha256(TROZOS.join(""));
  return [
    {
      texto: `Una función que convierte cualquier cantidad de datos en un código de tamaño fijo se llama hash. Con los mismos datos da siempre el mismo código. SHA-256 da 32 bytes, y esos 8 trozos dan ${entero.slice(0, 16)}…`,
      foto: foto(TROZOS, todo),
      datos: [{ nombre: "SHA-256", valor: `${todo}…`, activa: true }],
    },
    {
      texto:
        "Aquí mostramos solo los primeros 4 caracteres, para poder leerlos. Son de un SHA-256 real: escribe algo abajo y compruébalo. Cambia una letra y cambia todo el código.",
      foto: foto(TROZOS, todo),
      datos: [{ nombre: "SHA-256", valor: `${todo}…`, activa: true }],
    },
    {
      texto: `Encontrar dos entradas con el mismo código completo es impracticable. Por eso, si alguien de confianza publica ${todo} y a ti te da ${todo}, tu archivo es idéntico.`,
      foto: { ...foto(TROZOS, todo, "foco"), publicada: publica2(todo) },
      datos: [{ nombre: "publicado", valor: todo }],
    },
    {
      texto: `Con el trozo cambiado te da ${malo}. Detectado. Pero tuviste que bajar todo antes de saberlo.`,
      foto: { ...foto(falso, malo, "mal"), publicada: publica2(todo) },
      datos: [
        { nombre: "publicado", valor: todo },
        { nombre: "el tuyo", valor: malo, activa: true },
      ],
    },
    {
      texto:
        "Y no sabes cuál está mal: el código resume todo y nada más. Hay que bajar los 8 otra vez.",
      predice: {
        enunciado: `Tu hash da ${malo} y el publicado es ${todo}. ¿Cuántos trozos debes volver a bajar?`,
        respuesta: 8,
        opciones: opciones([1, 4, 8]),
        pista: "¿El hash te dice qué trozo falló?",
      },
      foto: { ...foto(falso, malo, "mal"), publicada: publica2(todo) },
      datos: [{ nombre: "bajados", valor: "8 de 8", activa: true }],
    },
    {
      texto:
        "Segunda idea: un hash por trozo. Ahora el trozo malo se delata solo.",
      foto: fotoDe(falso, n, {
        hasta: 1,
        compacta: true,
        tonos: { "0:3": "mal" },
        signos: { "0:3": "≠" },
        tonosTrozo: { 3: "mal" },
      }),
      datos: [{ nombre: "hashes de confianza", valor: "8", activa: true }],
    },
    {
      texto: `Pero esa lista también debe venir de alguien de confianza, y crece con el archivo. Con un millón de trozos son 32 MB de hashes. Queremos reducir esa confianza a un solo hash.`,
      foto: fotoDe(TROZOS, n, {
        hasta: 1,
        compacta: true,
        tonos: tonosDe(n[0]!.map((_, i) => ({ nivel: 0, i }))),
      }),
      tarjetas: [
        {
          titulo: "Lista de hashes",
          filas: [
            ["un millón de trozos", "32 MB"],
            ["detecta el trozo malo", "sí"],
          ],
        },
        {
          titulo: "Lo que buscamos",
          activa: true,
          filas: [
            ["de confianza", "32 bytes"],
            ["detecta el trozo malo", "sí"],
          ],
        },
      ],
    },
  ];
}

export function guionArbol(): PasoM[] {
  const n = niveles();
  const paso = (texto: string, hasta: number, linea: number, extra = {}) => ({
    texto,
    foto: fotoDe(TROZOS, n, {
      hasta,
      tonos: tonosDe(
        (n[hasta - 1] ?? []).map((_, i) => ({ nivel: hasta - 1, i })),
      ),
    }),
    datos: [
      {
        nombre: "hashes calculados",
        valor: String(n.slice(0, hasta).reduce((s, x) => s + x.length, 0)),
        activa: true,
      },
    ],
    codigo: lineas(CONSTRUIR, linea),
    ...extra,
  });
  return [
    paso(
      "Empieza como la lista: un hash por trozo. Estas cajas se llaman hojas.",
      1,
      1,
    ),
    paso("Cuatro: cada pareja de hojas da un hash.", 1, 3, {
      predice: {
        enunciado:
          "Ahora juntas las hojas de dos en dos y calculas el hash de cada pareja. Hay 8 hojas: ¿cuántos hashes salen?",
        respuesta: 4,
        opciones: opciones([2, 4, 6]),
        pista: "Cada pareja da un hash.",
      },
    }),
    paso(
      `Por ejemplo, ${n[0]![0]} + ${n[0]![1]} da ${n[1]![0]}. Esa caja resume sus dos trozos.`,
      2,
      3,
    ),
    paso(
      "Otra vez, con los 4 hashes de esa fila. Cada caja resume los trozos que tiene debajo.",
      3,
      3,
    ),
    paso(
      `Y una vez más. Queda uno solo: ${raizDe(n)}, la raíz. Este árbol de hashes se llama árbol de Merkle.`,
      4,
      4,
    ),
    {
      texto:
        "La raíz no guarda los datos: guarda un hash de 32 bytes, tanto para 1 KB como para 1 TB. Basta con que conozcas esa raíz por una fuente de confianza.",
      foto: fotoDe(TROZOS, n, {
        publicada: publica(),
        tonos: { [id({ nivel: 3, i: 0 })]: "foco" },
      }),
      datos: [
        { nombre: "de confianza", valor: "1 hash", activa: true },
        { nombre: "hashes del árbol", valor: "15" },
      ],
      codigo: lineas(CONSTRUIR, 4),
    },
  ];
}

const CUATRO = ["12", "30", "45", "8"];

function mediaDeIntentos(caracteres: number) {
  const veces = 8;
  let suma = 0;
  for (let k = 0; k < veces; k++)
    suma += buscarColision(sha256(`objetivo ${k}`), caracteres);
  return Math.round(suma / veces);
}

export const guionNumeros = () => conCodigo(pasosNumeros(), JUGAR);

function pasosNumeros(): PasoM[] {
  const n = construir(CUATRO, JUGUETE);
  const falsado = [...CUATRO];
  falsado[2] = "46";
  const cambio = construir(falsado, JUGUETE);
  const forja = falsificarJuguete(CUATRO, 2);
  const forjado = [...CUATRO];
  forjado[2] = String(forja.x);
  forjado[3] = String(forja.y);
  const nf = construir(forjado, JUGUETE);
  const publicada = {
    hash: raizDe(n),
    rotulo: "raíz publicada",
    tono: "normal" as Tono,
  };
  const prueba = pruebaDe(n, 2);
  const v = verificar("45", prueba, JUGUETE);
  const medidas = [1, 2, 3].map((c) => ({
    c,
    intentos: mediaDeIntentos(c),
  }));
  const ver = (hasta: number, foco: Posicion[], extra: OpcionesFoto = {}) =>
    fotoDe(CUATRO, n, { hasta, tonos: tonosDe(foco), publicada, ...extra });
  return [
    {
      texto:
        "Para seguir las cuentas a mano usamos un hash de juguete: h(x) es la suma de sus números, módulo 100, que es quedarse con las dos últimas cifras. Con 4 trozos. Las hojas valen lo mismo que el trozo.",
      foto: ver(
        1,
        [0, 1, 2, 3].map((i) => ({ nivel: 0, i })),
        { publicada: undefined },
      ),
      datos: CUATRO.map((t, k) => ({ nombre: `H${k + 1}`, valor: t })),
    },
    {
      texto: "H12 es h(12 + 30) = 42. H34 es h(45 + 8) = 53.",
      foto: ver(
        2,
        [0, 1].map((i) => ({ nivel: 1, i })),
        { publicada: undefined },
      ),
      datos: [
        { nombre: "H12", valor: n[1]![0]!, activa: true },
        { nombre: "H34", valor: n[1]![1]!, activa: true },
      ],
    },
    {
      texto: "La raíz es h(42 + 53) = 95.",
      foto: ver(3, [{ nivel: 2, i: 0 }]),
      datos: [{ nombre: "raíz", valor: raizDe(n), activa: true }],
    },
    {
      texto: "96: ya no es la publicada. Detectado.",
      predice: {
        enunciado: "Alguien cambia t3 de 45 a 46. ¿Qué raíz sale?",
        respuesta: raizDe(cambio),
        opciones: opciones(["95", "96", "99"]),
        pista: "H3 sube 1, H34 sube 1 y la raíz sube 1.",
      },
      foto: fotoDe(falsado, n, {
        publicada,
        hasta: 1,
        tonosTrozo: { 2: "mal" },
      }),
    },
    {
      texto: `H3 pasa a ${cambio[0]![2]}, H34 a ${cambio[1]![1]} y la raíz a ${raizDe(cambio)}.`,
      foto: fotoDe(falsado, cambio, {
        publicada: { ...publicada, tono: "mal" },
        tonos: tonosDe(caminoDe(4, 2), "mal"),
        tonosTrozo: { 2: "mal" },
        signos: { "2:0": "≠" },
      }),
      datos: [
        { nombre: "publicada", valor: raizDe(n) },
        { nombre: "calculada", valor: raizDe(cambio), activa: true },
      ],
    },
    {
      texto: `Verificar t3 = 45 sin los demás. Te dan H4 = ${prueba[0]!.hash} y H12 = ${prueba[1]!.hash}. Calculas H3 = ${v.hoja}, H34 = ${v.subidas[0]!.resultado} y la raíz = ${v.raiz}. Coincide: usaste 2 hashes y nunca viste t1, t2 ni t4.`,
      foto: fotoDe(CUATRO, n, {
        publicada,
        tonos: tonosDe(prueba),
        tonosTrozo: { 2: "foco" },
        signos: { "2:0": "=" },
      }),
      datos: [{ nombre: "hashes usados", valor: "2", activa: true }],
    },
    {
      texto: `¿Y si un atacante te da un trozo falso y hashes falsos? Con este hash es fácil: t3 = ${forja.x} y t4 = ${forja.y} suman lo mismo, y la raíz sigue siendo ${forja.raiz}.`,
      foto: fotoDe(forjado, nf, {
        publicada,
        tonosTrozo: { 2: "mal", 3: "mal" },
        tonos: { "2:0": "mal" },
        signos: { "2:0": "=" },
      }),
      datos: [{ nombre: "raíz falsa", valor: forja.raiz, activa: true }],
    },
    {
      texto: `Con SHA-256 no. Probamos códigos al azar hasta acertar sus primeros caracteres: acertar ${medidas[2]!.c} costó ${num(medidas[2]!.intentos)} intentos de media, y cada carácter más multiplica por 16. El código entero tiene 64: ahí está toda la seguridad.`,
      tabla: {
        columnas: ["Caracteres iguales", "Intentos medidos"],
        filas: medidas.map((m) => [String(m.c), num(m.intentos)]),
      },
    },
  ];
}

export function guionManipular(): PasoM[] {
  const n = niveles();
  return [
    {
      texto: "Tienes los 8 trozos y conoces la raíz publicada.",
      foto: fotoDe(TROZOS, n, { publicada: publica() }),
      datos: [{ nombre: "raíz calculada", valor: raizDe(n) }],
      codigo: lineas(CONSTRUIR),
    },
    {
      texto: "Mira cómo sube.",
      predice: {
        enunciado: "Toca un trozo para cambiarle una letra.",
        respuesta: "hecho",
        pista: "Toca una de las palabras de abajo.",
      },
      toque: "trozo",
      foto: fotoDe(TROZOS, n, { publicada: publica(), tocables: true }),
      codigo: lineas(CONSTRUIR),
    },
  ];
}

export function subidaManipular(i: number): PasoM[] {
  const a = niveles();
  const falso = [...TROZOS];
  const palabra = falso[i]!;
  falso[i] = `${palabra.slice(0, 2)}${palabra.endsWith("x") ? "y" : "x"}`;
  const b = construir(falso);
  const ruta = caminoDe(8, i);
  const pasos: PasoM[] = [
    {
      texto: `${palabra} pasó a ${falso[i]}. Los hashes de arriba todavía son los viejos.`,
      predice: {
        enunciado: "¿Cuántos hashes de los 15 van a cambiar?",
        respuesta: ruta.length,
        opciones: opciones([1, 4, 8, 15]),
        pista: "Solo cambian los que tienen ese trozo debajo.",
      },
      foto: fotoDe(falso, a, {
        publicada: publica(),
        tonosTrozo: { [i]: "foco" },
      }),
      codigo: lineas(CONSTRUIR, 1),
    },
  ];
  ruta.forEach((p, k) => {
    const hechas = ruta.slice(0, k + 1);
    const mezcla = a.map((nivel, j) =>
      nivel.map((h, m) =>
        hechas.some((q) => q.nivel === j && q.i === m) ? b[j]![m]! : h,
      ),
    );
    const antes = a[p.nivel]![p.i]!;
    const ahora = b[p.nivel]![p.i]!;
    pasos.push({
      texto:
        k === 0
          ? `Su hoja cambia: de ${antes} a ${ahora}. No se parecen: una letra cambia todo el código.`
          : k === ruta.length - 1
            ? `Llega a la raíz: de ${antes} a ${ahora}. Ya no coincide con la publicada: cualquier alteración se detecta.`
            : `Sube: el padre mezcla ese hash, así que pasa de ${antes} a ${ahora}.`,
      foto: fotoDe(falso, mezcla, {
        publicada: {
          ...publica(),
          tono: k === ruta.length - 1 ? "mal" : "normal",
        },
        tonos: tonosDe(hechas),
        tonosTrozo: { [i]: "foco" },
        marca: p,
      }),
      datos: [
        { nombre: "hashes cambiados", valor: String(k + 1), activa: true },
        { nombre: "intactos", valor: String(15 - k - 1) },
      ],
      codigo: lineas(CONSTRUIR, k === 0 ? 1 : 3),
    });
  });
  pasos.push({
    texto:
      "El cambio subió por un solo camino: log₂ n + 1 hashes, con log₂ n el número de veces que n se parte por la mitad hasta llegar a 1. Los hermanos no cambiaron.",
    foto: fotoDe(falso, b, {
      publicada: { ...publica(), tono: "mal" },
      tonos: tonosDe(ruta),
      tonosTrozo: { [i]: "foco" },
    }),
    datos: [
      {
        nombre: "hashes cambiados",
        valor: `${ruta.length} de 15`,
        activa: true,
      },
    ],
    codigo: lineas(CONSTRUIR),
  });
  return pasos;
}

const BLOQUE = 2;

export function guionPrueba(falso: boolean, bloque = BLOQUE): PasoM[] {
  const n = niveles();
  const buena = pruebaDe(n, bloque);
  const entregada = buena.map((h, k) =>
    falso && k === 1 ? { ...h, hash: corto(`falso ${h.hash}`) } : h,
  );
  const v = verificar(TROZOS[bloque]!, entregada, SHA);
  const subida = caminoDe(8, bloque);
  const raiz = raizDe(n);
  const ok = v.raiz === raiz;
  const conocidas = (k: number) => [
    ...subida.slice(0, k + 1),
    ...entregada.slice(0, Math.max(0, k)),
  ];
  const valores = n.map((nivel, j) =>
    nivel.map((h, i) => {
      const dada = entregada.find((q) => q.nivel === j && q.i === i);
      if (dada) return dada.hash;
      const s = subida.findIndex((q) => q.nivel === j && q.i === i);
      if (s === 0) return v.hoja;
      return s > 0 ? v.subidas[s - 1]!.resultado : h;
    }),
  );
  const tenues = Object.fromEntries(
    TROZOS.map((_, t) => [t, t === bloque ? "foco" : "tenue"]),
  ) as Record<number, Tono>;
  const foto = (k: number, extra: OpcionesFoto = {}) =>
    fotoDe(TROZOS, valores, {
      publicada: publica(),
      ocultas: (p) =>
        !conocidas(k).some((q) => q.nivel === p.nivel && q.i === p.i),
      tonosTrozo: tenues,
      ...extra,
    });
  const pasos: PasoM[] = [
    {
      texto: `Tienes un solo trozo, ${TROZOS[bloque]}, y la raíz publicada. No viste nada más: de las cajas vacías no sabes nada.`,
      foto: foto(-1),
      datos: [
        { nombre: "hashes recibidos", valor: "0" },
        { nombre: "trozos que no viste", valor: "7" },
      ],
      codigo: lineas(SUBIR),
    },
    {
      texto: `Calculas su hash: ${v.hoja}. Para subir, necesitas la caja que se mezcla con la tuya.`,
      foto: foto(0, { tonos: { [id(subida[0]!)]: "foco" } }),
      datos: [
        { nombre: "hashes recibidos", valor: "0" },
        { nombre: "trozos que no viste", valor: "7" },
      ],
      codigo: lineas(SUBIR, 1),
    },
  ];
  entregada.forEach((h, k) => {
    const sube = v.subidas[k]!;
    pasos.push({
      texto: "Es su hermana, la otra caja de la pareja. Te la dan.",
      predice: {
        enunciado: "Toca la caja que necesitas para subir un nivel.",
        respuesta: id(h),
        pista:
          "Sube de dos en dos: busca la caja que forma pareja con la tuya.",
      },
      toque: "caja",
      foto: foto(k, {
        tonos: { [id(subida[k]!)]: "foco" },
        tocablesCaja: (p) => p.nivel === h.nivel && p.i !== subida[k]!.i,
      }),
      datos: [
        { nombre: "hashes recibidos", valor: String(k) },
        { nombre: "trozos que no viste", valor: "7" },
      ],
      codigo: lineas(SUBIR, 2),
    });
    pasos.push({
      texto: `hash(${sube.izq} + ${sube.der}) = ${sube.resultado}.`,
      foto: foto(k + 1, {
        tonos: {
          [id(h)]: "foco",
          [id(subida[k]!)]: "foco",
          [id(subida[k + 1]!)]: "foco",
        },
        marca: subida[k + 1]!,
      }),
      datos: [
        { nombre: "hashes recibidos", valor: String(k + 1), activa: true },
        { nombre: "calculado", valor: sube.resultado },
      ],
      codigo: lineas(SUBIR, 3),
    });
  });
  const cima = id({ nivel: n.length - 1, i: 0 });
  pasos.push({
    texto: ok
      ? `Calculaste ${v.raiz} y la publicada es ${raiz}: coinciden. Con 3 hashes comprobaste un trozo sin ver los otros 7. Esos hermanos se llaman prueba de inclusión.`
      : `Calculaste ${v.raiz} y la publicada es ${raiz}: no coinciden. Un hermano falso no puede dar la raíz correcta, así que la prueba se rechaza.`,
    foto: foto(buena.length, {
      publicada: { ...publica(), tono: ok ? "foco" : "mal" },
      tonos: { [cima]: ok ? "foco" : "mal" },
      signos: { [cima]: ok ? "=" : "≠" },
    }),
    datos: [
      { nombre: "calculada", valor: v.raiz, activa: true },
      { nombre: "publicada", valor: raiz },
    ],
    codigo: lineas(SUBIR, 4),
  });
  pasos.push({
    texto: ok
      ? "Con un millón de trozos serían 20 hashes. Quien te los da no puede engañarte, porque no puede fabricar otro camino que dé la misma raíz. Activa el hermano falso y compruébalo."
      : "Quita el error y compara: con los hermanos verdaderos, la misma cuenta llega a la raíz publicada.",
    foto: fotoDe(TROZOS, n, {
      publicada: publica(),
      tonos: tonosDe(buena),
      tonosTrozo: { [bloque]: "foco" },
    }),
    datos: [
      { nombre: "prueba", valor: `${buena.length} hashes`, activa: true },
      { nombre: "un millón de trozos", valor: "20 hashes" },
    ],
    codigo: lineas(SUBIR),
  });
  return pasos;
}

export function guionDiferencias(distintos: readonly number[]): PasoM[] {
  const a = niveles();
  const otros = TROZOS.map((t, k) =>
    distintos.includes(k) ? `${t.slice(0, 2)}x` : t,
  );
  const b = construir(otros);
  const d = diferencias(a, b);
  const visitas = d.visitas;
  const tonosHasta = (k: number) => {
    const tonos: Record<string, Tono> = {};
    const signos: Record<string, string> = {};
    for (const v of visitas.slice(0, k)) {
      tonos[id(v)] = v.igual ? "tenue" : "mal";
      signos[id(v)] = v.igual ? "=" : "≠";
    }
    const ultima = visitas[k - 1];
    if (ultima && !ultima.igual) tonos[id(ultima)] = "foco";
    return { tonos, signos };
  };
  const foto = (k: number, marca?: Posicion) =>
    fotoDe(otros, a, {
      otros: b,
      tocables: true,
      tonosTrozo: Object.fromEntries(distintos.map((t) => [t, "normal"])),
      ...tonosHasta(k),
      ...(marca ? { marca } : {}),
    });
  const conteo = (k: number) => [
    { nombre: "comparados", valor: String(k), activa: true },
    { nombre: "en total", valor: "15" },
    {
      nombre: "distintos",
      valor: String(
        d.hojas.filter((h) =>
          visitas.slice(0, k).some((v) => v.nivel === 0 && v.i === h),
        ).length,
      ),
    },
  ];
  const pasos: PasoM[] = [
    {
      texto:
        "Dos servidores guardan los mismos 8 trozos y quieren saber en qué difieren, sin enviarse todo. Cada caja muestra el hash de los dos: arriba el del servidor A, abajo el del B. Toca un trozo para cambiarlo en B.",
      foto: foto(0),
      datos: conteo(0),
      codigo: lineas(COMPARAR),
    },
  ];
  visitas.forEach((v, k) => {
    const hijos = visitas.slice(k + 1, k + 3);
    const izqDifiere = hijos[0]?.igual === false;
    const pregunta =
      !v.igual && v.nivel === a.length - 1 && distintos.length === 1
        ? {
            enunciado:
              "Las raíces difieren. Comparas sus dos hijos. ¿Por qué rama bajarás?",
            respuesta: izqDifiere ? "izq" : "der",
            opciones: [
              { valor: "izq", etiqueta: "Izquierda" },
              { valor: "der", etiqueta: "Derecha" },
            ],
            pista: "Mira qué hijo tiene dos hashes distintos.",
          }
        : undefined;
    pasos.push({
      texto: v.igual
        ? `${a[v.nivel]![v.i]} y ${b[v.nivel]![v.i]} son iguales: toda esa rama es idéntica y no se abre.`
        : v.nivel === 0
          ? `Aquí está: el trozo ${v.i + 1} difiere.`
          : `${a[v.nivel]![v.i]} y ${b[v.nivel]![v.i]} difieren: hay que mirar sus dos hijos.`,
      foto: foto(k + 1, v),
      datos: conteo(k + 1),
      codigo: lineas(COMPARAR, v.igual ? 1 : v.nivel === 0 ? 2 : 3),
    });
    if (pregunta)
      pasos.push({
        texto: "Baja solo por la rama que no coincide.",
        predice: pregunta,
        foto: foto(k + 1, v),
        datos: conteo(k + 1),
        codigo: lineas(COMPARAR, 3),
      });
  });
  if (visitas.length === 1)
    pasos.push({
      texto:
        "Raíces iguales: no hay nada que hacer. Bastó un solo envío de 32 bytes.",
      foto: foto(1),
      datos: conteo(1),
      codigo: lineas(COMPARAR, 1),
    });
  else
    pasos.push({
      texto: `${visitas.length} comparaciones de 15. Es la estrategia de descartar la mitad de la búsqueda binaria, aplicada a datos que están en dos máquinas. Cassandra la usa para reparar réplicas, y si difiere un trozo de un millón intercambian unos 20 niveles.`,
      foto: foto(visitas.length),
      datos: conteo(visitas.length),
      codigo: lineas(COMPARAR),
    });
  return pasos;
}
