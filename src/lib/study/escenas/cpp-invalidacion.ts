import type { Ficha, FotoFichas, PasoFichas } from "./cpp-fichas";
import { Grabador, type Fallo } from "./cpp-traza";

export type NombreContenedor =
  "vector" | "deque" | "list" | "map" | "unordered_map";

export type Operacion =
  | "insertar-con-sitio"
  | "insertar-sin-sitio"
  | "borrar-otro"
  | "insertar-en-medio";

export interface Veredicto {
  iterador: boolean;
  referencia: boolean;
  mueve: string;
}

const SIN_MOVER = "Nada: cada elemento es un nodo que no se mueve.";

export function invalida(c: NombreContenedor, o: Operacion): Veredicto {
  if (c === "vector") {
    if (o === "insertar-sin-sitio")
      return {
        iterador: false,
        referencia: false,
        mueve: "Todo: reserva otro bloque y se muda.",
      };
    if (o === "insertar-con-sitio")
      return {
        iterador: true,
        referencia: true,
        mueve: "Nada que esté antes: solo cambia `end()`.",
      };
    return {
      iterador: true,
      referencia: true,
      mueve: "Solo lo que está detrás de ese punto.",
    };
  }
  if (c === "deque") {
    if (o === "insertar-en-medio")
      return {
        iterador: false,
        referencia: false,
        mueve: "Los elementos se corren.",
      };
    if (o === "borrar-otro")
      return {
        iterador: true,
        referencia: true,
        mueve: "En un extremo, solo se invalida lo borrado.",
      };
    return {
      iterador: false,
      referencia: true,
      mueve: "El índice de bloques se rehace; los bloques no se mueven.",
    };
  }
  if (c === "unordered_map" && o === "insertar-sin-sitio")
    return {
      iterador: false,
      referencia: true,
      mueve: "Las cubetas se rehacen; los nodos no se mueven.",
    };
  return { iterador: true, referencia: true, mueve: SIN_MOVER };
}

export const NOMBRES_OPERACION: Record<
  NombreContenedor,
  Partial<Record<Operacion, string>>
> = {
  vector: {
    "insertar-con-sitio": "push_back, con capacidad libre",
    "insertar-sin-sitio": "push_back, sin capacidad",
    "borrar-otro": "borrar un elemento posterior",
  },
  deque: {
    "insertar-con-sitio": "push_back o push_front",
    "insertar-en-medio": "insertar en medio",
    "borrar-otro": "borrar en un extremo, otro elemento",
  },
  list: {
    "insertar-con-sitio": "insertar",
    "borrar-otro": "borrar otro elemento",
  },
  map: {
    "insertar-con-sitio": "insertar",
    "borrar-otro": "borrar otro elemento",
  },
  unordered_map: {
    "insertar-con-sitio": "insertar, sin rehacer la tabla",
    "insertar-sin-sitio": "insertar, y la tabla se rehace",
    "borrar-otro": "borrar otro elemento",
  },
};

export const fotoRegla = (
  c: NombreContenedor,
  o: Operacion,
  mostrar: boolean,
): FotoFichas => {
  const v = invalida(c, o);
  const ficha = (id: string, titulo: string, sigue: boolean): Ficha => ({
    id,
    titulo,
    ...(mostrar
      ? {
          estado: sigue ? ("gana" as const) : ("error" as const),
          etiqueta: sigue
            ? "sigue valiendo"
            : "invalidado: usarlo es indefinido",
        }
      : { etiqueta: "¿sigue valiendo?" }),
  });
  return {
    zonas: [
      {
        id: "z-c",
        titulo: c,
        fichas: [
          {
            id: "op",
            titulo: NOMBRES_OPERACION[c][o]!,
            ...(mostrar && { lineas: partir(v.mueve.replaceAll("`", "")) }),
          },
        ],
      },
      {
        id: "z-g",
        titulo: "Lo que guardaste antes",
        fichas: [
          ficha("it", "auto it", v.iterador),
          ficha("r", "int& r", v.referencia),
        ],
      },
    ],
  };
};

export function partir(texto: string, largo = 38) {
  const lineas: string[] = [];
  let actual = "";
  for (const p of texto.split(" ")) {
    if ((actual + " " + p).trim().length > largo) {
      lineas.push(actual);
      actual = p;
    } else actual = (actual + " " + p).trim();
  }
  return actual ? [...lineas, actual] : lineas;
}

const RECORRIDO: readonly {
  c: NombreContenedor;
  o: Operacion;
  pregunta?: { texto: string; pista: string; acierto: string };
}[] = [
  { c: "vector", o: "insertar-sin-sitio" },
  { c: "vector", o: "insertar-con-sitio" },
  {
    c: "deque",
    o: "insertar-con-sitio",
    pregunta: {
      texto: "`deque`: añades por un extremo. ¿Qué sigue valiendo?",
      pista:
        "Los bloques no se mueven; el índice que los apunta puede rehacerse.",
      acierto:
        "La referencia. En una prueba, una referencia a `d[1]` siguió bien tras 200.000 inserciones.",
    },
  },
  { c: "list", o: "insertar-con-sitio" },
  { c: "map", o: "borrar-otro" },
  {
    c: "unordered_map",
    o: "insertar-sin-sitio",
    pregunta: {
      texto: "`unordered_map`: la tabla se rehace. ¿Qué sigue valiendo?",
      pista: "Un iterador sabe en qué cubeta estaba.",
      acierto:
        "La referencia: llenar la tabla pasó de 2 a 1.597 cubetas, y siguió leyendo el valor correcto.",
    },
  },
];

const clave = (v: Veredicto) =>
  v.iterador ? "los-dos" : v.referencia ? "referencia" : "ninguno";

export const CODIGO_REGLAS = [
  "auto it = c.begin();",
  "auto& r = *it;",
  "// ... una operación sobre c ...",
  "it;  // ¿sigue valiendo?",
  "r;   // ¿sigue valiendo?",
];

export function pasosReglas() {
  let foto: FotoFichas = fotoRegla("vector", "insertar-sin-sitio", false);
  const g = new Grabador<FotoFichas>(() => foto);
  for (const { c, o, pregunta } of RECORRIDO) {
    if (pregunta) {
      foto = fotoRegla(c, o, false);
      g.pregunta(2, {
        pregunta: pregunta.texto,
        opciones: [
          { id: "los-dos", texto: "Los dos" },
          { id: "referencia", texto: "Solo la referencia" },
          { id: "ninguno", texto: "Ninguno" },
        ],
        pista: pregunta.pista,
        acierto: pregunta.acierto,
        respuesta: () => clave(invalida(c, o)),
      });
    }
    g.paso(
      2,
      () => {
        foto = fotoRegla(c, o, true);
      },
      `\`${c}\`, ${NOMBRES_OPERACION[c][o]}: ${invalida(c, o).mueve}`,
    );
  }
  return g.pasos;
}

export const MAL = [
  "for (auto it = m.begin(); it != m.end(); ++it) {",
  "    if (it->first % 2 == 0) m.erase(it);",
  "}",
];
export const BIEN = [
  "for (auto it = m.begin(); it != m.end();) {",
  "    if (it->first % 2 == 0) {",
  "        it = m.erase(it);",
  "    } else {",
  "        ++it;",
  "    }",
  "}",
];

export function borrarPares(claves: readonly number[]) {
  const vivos = [...claves];
  let k = 0;
  while (k < vivos.length) {
    if (vivos[k]! % 2 === 0) vivos.splice(k, 1);
    else k += 1;
  }
  return vivos;
}

export function pasosBorrar() {
  let vivos = [1, 2, 3];
  let muerto: number | undefined;
  let it: number | undefined = 1;
  let fallo: Fallo | undefined;
  const foto = (): FotoFichas => ({
    zonas: [
      {
        id: "z-m",
        titulo: "Nodos del map",
        fichas: [
          ...vivos.map((k) => ({
            id: `n${k}`,
            titulo: `clave ${k}`,
            ...(k === it && { estado: "nueva" as const }),
          })),
          ...(muerto !== undefined
            ? [
                {
                  id: `n${muerto}`,
                  titulo: `clave ${muerto}`,
                  estado: "error" as const,
                  etiqueta: "destruido",
                },
              ]
            : []),
        ],
      },
      {
        id: "z-i",
        titulo: "Iterador",
        fichas: [
          { id: "it", titulo: it === undefined ? "it == m.end()" : "it" },
        ],
      },
    ],
    enlaces:
      it === undefined
        ? []
        : [{ desde: "it", hacia: `n${it}`, roto: it === muerto }],
    ...(fallo && { fallo }),
  });
  const g = new Grabador(foto);
  g.paso(0, () => {}, "Quieres quitar las claves pares de un `map`.");
  g.paso(
    0,
    () => void (it = 2),
    "`++it` lee los enlaces del nodo y llega al 2.",
  );
  g.paso(
    1,
    () => {
      vivos = [1, 3];
      muerto = 2;
    },
    "`m.erase(it)` destruye justo el nodo donde está `it`.",
  );
  g.pregunta(0, {
    pregunta: "Ahora toca `++it`. ¿Qué pasa?",
    opciones: [
      { id: "error", texto: "Lee los enlaces de un nodo destruido" },
      {
        id: "bien",
        texto: "Avanza al 3: en un `map` solo se invalida lo borrado",
      },
    ],
    pista: "Lo borrado es justo lo que `it` señala.",
    acierto:
      "Lee un nodo destruido. Que solo se invalide lo borrado no te salva.",
    respuesta: () => (muerto === it ? "error" : "bien"),
  });
  g.paso(
    0,
    () => {
      fallo = {
        id: "borrado",
        titulo: "Usas un iterador invalidado",
        norma: "[associative.reqmts.general]",
      };
    },
    "Con un `for` por rango es igual: el `for` guarda el iterador por dentro.",
  );
  const k = g.pasos.length;
  g.paso(
    0,
    () => {
      vivos = [1, 2, 3];
      muerto = undefined;
      it = 1;
      fallo = undefined;
    },
    "`erase` devuelve el iterador al **siguiente** elemento, ya válido.",
  );
  g.paso(
    4,
    () => void (it = 2),
    "El `++it` sale de la cabecera y pasa a una sola rama.",
  );
  g.paso(
    2,
    () => {
      vivos = [1, 3];
      it = 3;
    },
    "Borrar y avanzar son la misma línea: en cada vuelta se avanza exactamente una vez.",
  );
  g.paso(
    4,
    () => void (it = undefined),
    `Quedan ${borrarPares([1, 2, 3]).length} elementos, como al correrlo.`,
  );
  for (const p of g.pasos.slice(k)) p.codigo = BIEN;
  return g.pasos;
}

export function contarMovidas(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  let bucle = 0;
  for (let k = 0; k < a.length;) {
    if (a[k]! % 2 === 0) {
      bucle += a.length - k - 1;
      a.splice(k, 1);
    } else k += 1;
  }
  const b = Array.from({ length: n }, (_, i) => i);
  let unaPasada = 0;
  let destino = 0;
  for (let k = 0; k < b.length; k++) {
    if (b[k]! % 2 === 0) continue;
    if (destino !== k) unaPasada += 1;
    destino += 1;
  }
  return { bucle, unaPasada };
}

export const CODIGO_ERASE_IF = [
  "// bucle: cada erase corre lo que queda detrás",
  "for (auto it = v.begin(); it != v.end();) {",
  "    if (*it % 2 == 0) it = v.erase(it);",
  "    else ++it;",
  "}",
  "",
  "// una sola pasada",
  "std::erase_if(v, [](int x) { return x % 2 == 0; });",
];

export function pasosEraseIf() {
  let filas: Ficha[] = [];
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "z",
        titulo: "Elementos movidos al quitar los pares",
        fichas: filas,
      },
    ],
  }));
  const fila = (n: number) => {
    const r = contarMovidas(n);
    return {
      id: `n${n}`,
      titulo: `con ${n} elementos`,
      lineas: [`bucle: ${r.bucle}`, `erase_if: ${r.unaPasada}`],
    };
  };
  g.paso(
    1,
    () => {
      filas = [fila(10)];
    },
    "Contado al correrlo: el bucle es correcto, y cada `erase` en medio corre todo lo que sigue.",
  );
  g.pregunta(1, {
    pregunta: "Con 10 veces más elementos, ¿cuánto crece el bucle?",
    opciones: [
      { id: "10", texto: "10 veces" },
      { id: "100", texto: "100 veces" },
    ],
    pista: "Son más `erase`, y cada uno corre más.",
    acierto: "100 veces: es O(n²). `erase_if` crece 10 veces: es O(n).",
    respuesta: () => String(contarMovidas(100).bucle / contarMovidas(10).bucle),
  });
  g.paso(
    1,
    () => {
      filas = [fila(10), fila(100)];
    },
    "`erase_if` hace una sola pasada.",
  );
  g.paso(
    7,
    () => {
      filas = [fila(10), fila(100), fila(1000)];
    },
    "Lo que va entre corchetes y llaves es una **lambda**, una función sin nombre que estudiarás en la clase siguiente.",
  );
  return g.pasos;
}

export const CODIGO_CORCHETES = [
  "std::map<std::string, int> m;",
  'std::println("{}", m["x"]);',
  'std::println("{}", m.size());',
  'std::println("{}", m.contains("y"));',
  'std::println("{}", m.size());',
  "",
  'std::map<int, std::string> k{{1, "a"}};',
  'auto [pos, nuevo] = k.try_emplace(1, "z");',
  'k[1] = "z";',
];

export function correrCorchetes() {
  const m = new Map<string, number>();
  const salida: string[] = [];
  if (!m.has("x")) m.set("x", 0);
  salida.push(String(m.get("x")));
  salida.push(String(m.size));
  salida.push(String(m.has("y")));
  salida.push(String(m.size));
  const k = new Map<number, string>([[1, "a"]]);
  const nuevo = !k.has(1);
  if (nuevo) k.set(1, "z");
  salida.push(`${nuevo} ${k.get(1)}`);
  k.set(1, "z");
  salida.push(String(k.get(1)));
  return salida;
}

export function pasosCorchetes() {
  const final = correrCorchetes();
  const salida: string[] = [];
  let m: Ficha[] = [];
  let k: Ficha[] = [];
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      { id: "z-m", titulo: "m", fichas: m },
      { id: "z-k", titulo: "k", fichas: k },
    ],
    salida: [...salida],
  }));
  g.pregunta(2, {
    pregunta:
      'Leíste `m["x"]`, una clave que no estaba. ¿Cuánto da `m.size()`?',
    opciones: [
      { id: "0", texto: "0" },
      { id: "1", texto: "1" },
    ],
    pista: "`operator[]` no solo lee.",
    acierto:
      "1: leer con corchetes **crea** la entrada con un valor por defecto.",
    respuesta: () => final[1]!,
  });
  g.paso(
    1,
    () => {
      m = [
        {
          id: "x",
          titulo: "x → 0",
          estado: "nueva",
          etiqueta: "la creó la lectura",
        },
      ];
      salida.push(final[0]!);
    },
    "Por eso `operator[]` no existe en un `map` constante.",
  );
  g.paso(2, () => void salida.push(final[1]!), "Ya hay un elemento.");
  g.paso(
    3,
    () => void salida.push(final[2]!),
    "Para preguntar, `m.contains(k)` (C++20) o `m.find(k)`, que devuelve `m.end()` si no está.",
  );
  g.paso(
    4,
    () => void salida.push(final[3]!),
    "`contains` no insertó nada. `m.at(k)`, si falta, lanza una excepción.",
  );
  g.paso(
    6,
    () => {
      k = [{ id: "uno", titulo: "1 → a" }];
    },
    "Otro mapa, con la clave 1.",
  );
  g.pregunta(7, {
    pregunta: '`try_emplace(1, "z")`. ¿Qué queda en la clave 1?',
    opciones: [
      { id: "a", texto: "`a`" },
      { id: "z", texto: "`z`" },
    ],
    pista: "`try_emplace` inserta solo si la clave no existe.",
    acierto: "`a`: no pisa, y devuelve dónde quedó y si fue nueva.",
    respuesta: () => final[4]!.split(" ")[1]!,
  });
  g.paso(
    7,
    () => void salida.push(final[4]!),
    "Esos corchetes son una **declaración estructurada** (C++17): reparte los campos del par en dos nombres.",
  );
  g.paso(
    8,
    () => {
      k = [{ id: "uno", titulo: "1 → z", estado: "nueva" }];
      salida.push(final[5]!);
    },
    "`k[1]` da acceso al valor, y la asignación lo cambia.",
  );
  return g.pasos;
}

export interface Perfil {
  dominante: "clave" | "rango" | "recorrer";
  orden: boolean;
  cambiaPoco: boolean;
  direcciones: boolean;
}

export const SESIONES: Perfil = {
  dominante: "clave",
  orden: false,
  cambiaPoco: false,
  direcciones: true,
};

const CANDIDATOS = [
  "list",
  "vector",
  "flat_map",
  "map",
  "unordered_map",
] as const;
export type Candidato = (typeof CANDIDATOS)[number];

interface Filtro {
  pregunta: string;
  fuera: (p: Perfil) => readonly Candidato[];
  razon: (p: Perfil) => string;
}

const FILTROS: readonly Filtro[] = [
  {
    pregunta: "¿Cuál es la operación dominante?",
    fuera: (p) =>
      p.dominante === "recorrer"
        ? ["list", "flat_map", "map", "unordered_map"]
        : ["list", "vector"],
    razon: (p) =>
      p.dominante === "recorrer"
        ? "Recorrer todo: gana lo contiguo."
        : "Buscar por clave descarta `list` y `vector` sin ordenar: O(n) en cada una.",
  },
  {
    pregunta: "¿Hace falta orden?",
    fuera: (p) =>
      p.orden || p.dominante === "rango" ? ["unordered_map"] : ["map"],
    razon: (p) =>
      p.orden || p.dominante === "rango"
        ? "Una tabla hash no tiene orden: no hay consulta por rango."
        : "Sin esa necesidad, `map` paga por algo que no se usa.",
  },
  {
    pregunta: "¿Cuánto cambia?",
    fuera: (p) => (p.cambiaPoco ? [] : ["flat_map"]),
    razon: (p) =>
      p.cambiaPoco
        ? "Si casi no cambia, el O(n) de insertar en `flat_map` no importa."
        : "Con muchos cambios, `flat_map` mueve medio array en cada uno.",
  },
  {
    pregunta: "¿Alguien guarda punteros a elementos?",
    fuera: (p) => (p.direcciones ? ["vector", "flat_map"] : []),
    razon: (p) =>
      p.direcciones
        ? "Hace falta que los elementos no cambien de dirección."
        : "Nadie guarda punteros: cualquiera sirve.",
  },
];

export function elegir(p: Perfil) {
  let quedan: Candidato[] = [...CANDIDATOS];
  const rastro: { pregunta: string; razon: string; quedan: Candidato[] }[] = [];
  for (const f of FILTROS) {
    const fuera = f.fuera(p);
    const siguiente = quedan.filter((c) => !fuera.includes(c));
    if (siguiente.length) quedan = siguiente;
    rastro.push({
      pregunta: f.pregunta,
      razon: f.razon(p),
      quedan: [...quedan],
    });
  }
  const orden: readonly Candidato[] = p.cambiaPoco
    ? ["flat_map", "unordered_map", "map", "vector", "list"]
    : ["unordered_map", "map", "flat_map", "vector", "list"];
  const gana = orden.find((c) => quedan.includes(c))!;
  return { gana, quedan, rastro };
}

const APERTURA_SESIONES =
  "200.000 sesiones, 5.000 búsquedas por segundo, 100 cambios por segundo y una pasada por hora.";

export function pasosElegir(
  p: Perfil,
  conPregunta = true,
  apertura = APERTURA_SESIONES,
) {
  const { gana, rastro } = elegir(p);
  let quedan: readonly Candidato[] = CANDIDATOS;
  let final = false;
  const foto = (): FotoFichas => ({
    zonas: [
      {
        id: "z-q",
        titulo: "Siguen en pie",
        fichas: quedan.map((c) => ({
          id: c,
          titulo: c,
          ...(final &&
            c === gana && { estado: "gana" as const, etiqueta: "la elección" }),
        })),
      },
      {
        id: "z-f",
        titulo: "Descartados",
        fichas: CANDIDATOS.filter((c) => !quedan.includes(c)).map((c) => ({
          id: c,
          titulo: c,
          estado: "apagada" as const,
        })),
      },
    ],
  });
  const g = new Grabador(foto);
  g.paso(0, () => {}, apertura);
  rastro.forEach((r, k) => {
    g.paso(
      k,
      () => {
        quedan = r.quedan;
      },
      `${r.pregunta} ${r.razon}`,
    );
  });
  if (conPregunta)
    g.pregunta(3, {
      pregunta: "¿Qué contenedor queda?",
      opciones: [
        { id: "unordered_map", texto: "`unordered_map`" },
        { id: "map", texto: "`map`" },
        { id: "flat_map", texto: "`flat_map`" },
      ],
      pista: "Mira las tarjetas que siguen en pie.",
      acierto:
        "`std::unordered_map<std::uint64_t, Sesion>`, con `reserve(250'000)`.",
      respuesta: () => gana,
    });
  g.paso(
    3,
    () => void (final = true),
    conPregunta
      ? "La pasada de cada hora, que parecía el problema, es lo que menos pesa."
      : `Con ese perfil, \`${gana}\`.`,
  );
  return g.pasos;
}

export const CODIGO_ELEGIR = FILTROS.map((f) => `// ${f.pregunta}`);

export type CapituloInvalidar = "reglas" | "borrar" | "erase-if";
export type CapituloElegir = "corchetes" | "elegir";

export function pasosInvalidar(c: CapituloInvalidar): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "reglas") return { pasos: pasosReglas(), codigo: CODIGO_REGLAS };
  if (c === "borrar") return { pasos: pasosBorrar(), codigo: MAL };
  return { pasos: pasosEraseIf(), codigo: CODIGO_ERASE_IF };
}

export function pasosEleccion(c: CapituloElegir): {
  pasos: readonly PasoFichas[];
  codigo: readonly string[];
} {
  if (c === "corchetes")
    return { pasos: pasosCorchetes(), codigo: CODIGO_CORCHETES };
  return { pasos: pasosElegir(SESIONES), codigo: CODIGO_ELEGIR };
}
