import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Categoria =
  | "mal-formado"
  | "sin-diagnostico"
  | "implementacion"
  | "no-especificado"
  | "erroneo"
  | "indefinido"
  | "definido";

export const NOMBRE: Record<Categoria, string> = {
  "mal-formado": "Mal formado",
  "sin-diagnostico": "Mal formado, sin diagnóstico",
  implementacion: "Definido por la implementación",
  "no-especificado": "No especificado",
  erroneo: "Erróneo",
  indefinido: "Indefinido",
  definido: "Bien definido",
};

export const DICE: Record<Categoria, string> = {
  "mal-formado": "el compilador **debe** dar un error.",
  "sin-diagnostico": "está mal, pero nadie está obligado a notarlo.",
  implementacion: "varía entre compiladores, y cada uno debe documentarlo.",
  "no-especificado":
    "varía, sin documentarlo, pero es una de varias opciones válidas.",
  erroneo: "está mal, pero el resultado está acotado y se recomienda avisar.",
  indefinido: "ningún requisito: el programa entero deja de tener significado.",
  definido: "la norma dice qué pasa, en toda máquina.",
};

export interface Ejemplo {
  id: string;
  texto: string;
  categoria: Categoria;
  aqui: string;
}

export const EJEMPLOS: readonly Ejemplo[] = [
  {
    id: "hola",
    texto: 'int x = "hola";',
    categoria: "mal-formado",
    aqui: "clang lo rechaza",
  },
  {
    id: "inline",
    texto: "dos inline distintas",
    categoria: "sin-diagnostico",
    aqui: "suele compilar sin aviso",
  },
  {
    id: "long",
    texto: "sizeof(long)",
    categoria: "implementacion",
    aqui: "8 en esta Mac",
  },
  {
    id: "orden",
    texto: "f() + g()",
    categoria: "no-especificado",
    aqui: "aquí corrió f y luego g",
  },
  {
    id: "c26",
    texto: "leer int sin valor, C++26",
    categoria: "erroneo",
    aqui: "sin compilar: es un borrador",
  },
  {
    id: "max",
    texto: "INT_MAX + 1",
    categoria: "indefinido",
    aqui: "sin resultado que enseñar",
  },
  {
    id: "nulo",
    texto: "*p con p nulo",
    categoria: "indefinido",
    aqui: "sin resultado que enseñar",
  },
  {
    id: "c23",
    texto: "leer int sin valor, C++23",
    categoria: "indefinido",
    aqui: "sin resultado que enseñar",
  },
  {
    id: "u",
    texto: "UINT_MAX + 1",
    categoria: "definido",
    aqui: "da 0, siempre",
  },
  {
    id: "movido",
    texto: "v.size() tras mover v",
    categoria: "no-especificado",
    aqui: "aquí dio 0",
  },
];

export const ejemplo = (id: string) => EJEMPLOS.find((e) => e.id === id)!;

const FAMILIA: Record<Categoria, string> = {
  "mal-formado": "mal",
  "sin-diagnostico": "mal",
  implementacion: "varia",
  "no-especificado": "varia",
  definido: "varia",
  erroneo: "falta",
  indefinido: "falta",
};

const ZONAS = [
  ["mal", "No es un programa válido"],
  ["varia", "Es válido, y puede variar"],
  ["falta", "Falla al ejecutar"],
] as const;

function poner(m: Mesa, e: Ejemplo) {
  m.poner(FAMILIA[e.categoria], {
    id: e.id,
    titulo: e.texto,
    lineas: [NOMBRE[e.categoria]],
    estado: "nueva",
    etiqueta: e.aqui,
  });
}

function categorias(): Capitulo {
  const m = new Mesa(ZONAS);
  const codigo = [
    "std::size_t a = sizeof(long);",
    "int b = f() + g();",
    "int c = INT_MAX; c = c + 1;",
    'int d = "hola";',
  ];
  const conPregunta: Record<
    string,
    { p: string; o: Categoria[]; l: number; pista: string }
  > = {
    long: {
      p: "`sizeof(long)` es 8 aquí y 4 en otra máquina. ¿Qué es?",
      o: ["implementacion", "indefinido"],
      l: 0,
      pista:
        "El programa es correcto. Solo varía un número que cada compilador documenta.",
    },
    orden: {
      p: "En `f() + g()` corren las dos, en un orden que puede cambiar. ¿Qué es?",
      o: ["no-especificado", "indefinido"],
      l: 1,
      pista:
        "Hay dos opciones válidas, y el programa sigue teniendo significado.",
    },
    max: {
      p: "`INT_MAX + 1` en un `int`. ¿Qué es?",
      o: ["indefinido", "implementacion"],
      l: 2,
      pista: "Recuerda lo que hizo `-O2` con `crece`.",
    },
  };
  m.g.paso(
    [],
    () => {},
    "Se llama indefinido a cualquier rareza, y hay que separarlas porque se tratan distinto. Pregunta siempre qué se puede asumir.",
  );
  const orden = ["hola", "inline", "long", "orden", "c26", "max"];
  for (const id of orden) {
    const e = ejemplo(id);
    const q = conPregunta[id];
    if (q)
      m.g.pregunta(q.l, {
        pregunta: q.p,
        opciones: q.o.map((c) => ({ id: c, texto: NOMBRE[c] })),
        respuesta: () => e.categoria,
        pista: q.pista,
        acierto: `${NOMBRE[e.categoria]}.`,
      });
    m.g.paso(
      q?.l ?? (id === "hola" ? 3 : []),
      () => {
        poner(m, e);
        for (const z of orden)
          if (z !== id && m.esta(z)) m.marcar(z, { estado: undefined });
      },
      `**${NOMBRE[e.categoria]}**: ${DICE[e.categoria]}`,
    );
  }
  return m.capitulo(codigo);
}

function movido(): Capitulo {
  const m = new Mesa(ZONAS);
  const codigo = [
    "std::vector<int> v{1, 2, 3};",
    "auto w = std::move(v);",
    "v.size();",
    "v.assign({7, 8});",
  ];
  m.g.pregunta(2, {
    pregunta: "Usar `v` después de moverlo, ¿es indefinido?",
    opciones: opciones([
      ["no", "No: queda válido, sin que sepas qué contiene"],
      ["si", "Sí: el objeto ya no existe"],
    ]),
    respuesta: () =>
      ejemplo("movido").categoria === "indefinido" ? "si" : "no",
    pista: "El objeto sigue vivo: mover no lo destruye.",
    acierto: "Es un error común creer que sí.",
  });
  m.g.paso(
    2,
    () => poner(m, ejemplo("movido")),
    "`v.size()` responde algo cierto, y aquí dio 0. Lo que no puedes es suponer qué vale.",
  );
  m.g.paso(
    3,
    () => {
      m.marcar("movido", {
        lineas: ["asignarle es válido"],
        etiqueta: "aquí size dio 2",
      });
    },
    "Puedes asignarle algo nuevo o destruirlo.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_CATEGORIAS = { categorias, movido } as const;
export type CapituloCategorias = keyof typeof CAPITULOS_CATEGORIAS;

export function clasificar(id: string, c: Categoria) {
  const e = ejemplo(id);
  const m = new Mesa(ZONAS);
  poner(m, e);
  const bien = c === e.categoria;
  m.g.paso(
    [],
    () => {
      m.marcar(e.id, { estado: bien ? "gana" : "error" });
      if (!bien)
        m.fallo = {
          id: "categoria",
          titulo: `Dijiste ${NOMBRE[c]}, y es ${NOMBRE[e.categoria]}`,
          norma: "[intro.compliance]",
        };
    },
    `${bien ? "Bien." : "No."} **${NOMBRE[e.categoria]}**: ${DICE[e.categoria]}`,
  );
  return {
    pasos: m.g.pasos,
    codigo: [e.texto],
    bien,
    familia: FAMILIA[e.categoria]!,
  };
}
