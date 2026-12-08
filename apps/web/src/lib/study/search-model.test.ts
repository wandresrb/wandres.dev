import { expect, test } from "bun:test";
import {
  buildStudySearchGroups,
  compactStudySearchGroups,
  expandStudySearchGroups,
  isStudySearchGroups,
  type StudySearchCatalog,
} from "./search-model";
import {
  matchRange,
  normalizeStudySearch,
  prepareStudySearch,
  searchStudy,
} from "./search-match";
import { serializeStudySearchIndex } from "./search-index";

const catalog: StudySearchCatalog = {
  routes: [{ id: "rust", title: "Rust", href: "/rust", mark: "tech:rust" }],
  lessons: [
    {
      id: "rust/n8",
      title: "Quién conserva el valor",
      href: "/rust/ownership",
      exerciseIds: ["buffer-rust", "unpublished", "no-page"],
      routeTitle: "Rust",
      position: "8.1",
    },
  ],
  moments: [
    {
      id: "ownership/transfer",
      title: "Entregar el valor",
      topicTitle: "Ownership",
      lessonId: "rust/n8",
      href: "/rust/ownership/transfer",
    },
  ],
  exercises: [
    {
      id: "buffer-rust",
      title: "Observar y entregar sin clonar",
      lessonId: "rust/n8",
      manifestId: "a".repeat(64),
      href: "/rust/ownership/transfer",
    },
    {
      id: "unpublished",
      title: "Sin manifiesto",
      lessonId: "rust/n8",
      href: "/rust/ownership",
    },
    {
      id: "no-page",
      title: "Sin destino",
      lessonId: "rust/n8",
      manifestId: "a".repeat(64),
    },
    {
      id: "unlisted",
      title: "No referenciado",
      lessonId: "rust/n8",
      manifestId: "a".repeat(64),
      href: "/rust/ownership",
    },
  ],
};
const groups = buildStudySearchGroups(catalog);
const prepared = prepareStudySearch(groups);
const one = (value: string, keywords: string[]) =>
  prepareStudySearch([
    { heading: "G", items: [{ value, label: value, href: "/", keywords }] },
  ]);
const find = (query: string) =>
  searchStudy(prepared, query, 50).flatMap((group) => group.items);
test("URL estática deriva del payload, sin depender de la revisión de lecciones", () => {
  const first = serializeStudySearchIndex(groups);
  expect(serializeStudySearchIndex(structuredClone(groups))).toEqual(first);
  expect(first.url).toMatch(/^\/search-index\/[a-f0-9]{64}\.json$/);
  const changed = structuredClone(groups);
  changed[0]!.items[0]!.label += " editado";
  changed[0]!.items[0]!.keywords[0] = changed[0]!.items[0]!.label;
  expect(serializeStudySearchIndex(changed).url).not.toBe(first.url);
});
test("la forma compacta del índice se expande a los mismos grupos", () => {
  const published = JSON.parse(serializeStudySearchIndex(groups).json);
  expect(expandStudySearchGroups(published)).toEqual(groups);
  expect(JSON.stringify(published)).not.toContain('"keywords"');
  const withExtras = structuredClone(groups);
  withExtras[0]!.items[0]!.keywords.push("concepto");
  withExtras[0]!.items[0]!.mark = "tech:rust";
  const roundTrip = expandStudySearchGroups(
    JSON.parse(JSON.stringify(compactStudySearchGroups(withExtras))),
  );
  expect(roundTrip).toEqual(withExtras);
  expect(isStudySearchGroups(roundTrip)).toBe(true);
});
test("rechaza un índice mal formado tras expandirlo", () => {
  for (const bad of [null, {}, [null], [["Rutas", [["x", "y", "//evil"]]]]])
    expect(isStudySearchGroups(expandStudySearchGroups(bad))).toBe(false);
});
test("encuentra títulos distintos del ID y conserva destinos canónicos", () => {
  expect(find("quien conserva")[0]?.href).toBe("/rust/ownership");
  expect(find("observar")[0]?.href).toBe("/rust/ownership/transfer");
});
test.each(["PRÉSTAMOS", "prestamos", "pre\u0301stamos", "  préstamos  "])(
  "normaliza título, keywords y consulta: %s",
  (query) => {
    expect(normalizeStudySearch(query)).toBe("prestamos");
    expect(
      searchStudy(one("exercise:opaque", ["Título", "Préstamos"]), query, 5),
    ).toHaveLength(1);
  },
);
test("no inventa ejercicios sin referencia, manifiesto o destino", () => {
  expect(
    groups
      .find((group) => group.heading === "Ejercicios")
      ?.items.map((item) => item.value),
  ).toEqual(["exercise:buffer-rust"]);
});
test("conserva ancla de ejercicio legacy e IDs distintos por tipo", () => {
  const lesson = {
    ...catalog.lessons[0]!,
    id: "same",
    href: "/rust/legacy",
    exerciseIds: ["same"],
  };
  const result = buildStudySearchGroups({
    ...catalog,
    lessons: [lesson],
    exercises: [
      {
        id: "same",
        title: "Práctica publicada",
        lessonId: "same",
        manifestId: "a".repeat(64),
        href: "/rust/legacy#exercise-same",
      },
    ],
  });
  expect(
    result.find((group) => group.heading === "Ejercicios")?.items[0]?.href,
  ).toBe("/rust/legacy#exercise-same");
  const ids = result.flatMap((group) => group.items.map((item) => item.value));
  expect(ids).toContain("lesson:same");
  expect(ids).toContain("exercise:same");
  expect(new Set(ids).size).toBe(ids.length);
});
test("resultado vacío y consultas con tildes coinciden en ambas direcciones", () => {
  expect(find("inexistente")).toEqual([]);
  expect(searchStudy(one("analisis", []), "análisis", 5)).toHaveLength(1);
  expect(searchStudy(one("id", []), "", 5)).toHaveLength(1);
});
test("los títulos que empiezan por la consulta van primero y cada grupo se recorta", () => {
  const items = [
    "Árbol B",
    "El árbol rojo-negro",
    "Árboles AVL",
    "Árbol de rangos",
  ];
  const index = prepareStudySearch([
    {
      heading: "Lecciones",
      items: items.map((label, i) => ({
        value: `lesson:${i}`,
        label,
        href: `/${i}`,
        keywords: [label],
      })),
    },
  ]);
  expect(
    searchStudy(index, "arbol", 10)[0]!.items.map((item) => item.label),
  ).toEqual([
    "Árbol B",
    "Árboles AVL",
    "Árbol de rangos",
    "El árbol rojo-negro",
  ]);
  expect(searchStudy(index, "arbol", 2)[0]!.items).toHaveLength(2);
  expect(searchStudy(index, "", 3)[0]!.items).toHaveLength(3);
});
test("el dato secundario sale del catálogo y las rutas no lo llevan", () => {
  const meta = (heading: string) =>
    groups.find((group) => group.heading === heading)?.items[0]?.meta;
  expect(meta("Lecciones")).toBe("Rust · 8.1");
  expect(meta("Ejercicios")).toBe("Quién conserva el valor");
  expect(meta("Momentos")).toBe("Rust");
  expect(meta("Rutas")).toBeUndefined();
});
test("meta viaja en la forma compacta, con o sin mark, y es opcional", () => {
  const published = compactStudySearchGroups(groups);
  const lesson = published.find(([heading]) => heading === "Lecciones")!;
  expect(lesson[1][0]).toEqual([
    "lesson:rust/n8",
    "Quién conserva el valor",
    "/rust/ownership",
    [],
    null,
    "Rust · 8.1",
  ]);
  const route = published.find(([heading]) => heading === "Rutas")!;
  expect(route[1][0]).toEqual(["route:rust", "Rust", "/rust", [], "tech:rust"]);
  expect(
    expandStudySearchGroups([["Rutas", [["route:rust", "Rust", "/rust"]]]]),
  ).toEqual([
    {
      heading: "Rutas",
      items: [
        {
          value: "route:rust",
          label: "Rust",
          href: "/rust",
          keywords: ["Rust"],
        },
      ],
    },
  ]);
  expect(
    isStudySearchGroups(
      expandStudySearchGroups([
        ["Lecciones", [["lesson:x", "X", "/x", [], null, 3]]],
      ]),
    ),
  ).toBe(false);
});
test("la búsqueda también encuentra por el dato secundario", () => {
  expect(find("rust 8.1").map((item) => item.value)).toContain(
    "lesson:rust/n8",
  );
});
test("matchRange resalta sin tildes ni mayúsculas sobre el texto original", () => {
  expect(matchRange("Árbol de rangos", "arbol")).toEqual([0, 5]);
  expect(matchRange("El árbol rojo", "ÁRBOL")).toEqual([3, 8]);
  expect(matchRange("Conjuntos disjuntos", "disjuntos conj")).toEqual([10, 19]);
  expect(matchRange("Pila", "trie")).toBeUndefined();
  expect(matchRange("Pila", "  ")).toBeUndefined();
});
test("una subruta se busca como ruta, dice de qué ruta es y lleva a esa ruta", () => {
  const rutas = buildStudySearchGroups({
    ...catalog,
    subroutes: [
      {
        id: "rust-embebidos",
        title: "Embebidos",
        href: "/rust#subruta-rust-embebidos",
        mark: "tech:rust",
        routeTitle: "Rust",
      },
    ],
  }).find((group) => group.heading === "Rutas")!.items;
  expect(rutas.map((i) => [i.value, i.meta, i.href])).toEqual([
    ["route:rust", undefined, "/rust"],
    ["subroute:rust-embebidos", "Rust", "/rust#subruta-rust-embebidos"],
  ]);
  expect(
    searchStudy(
      prepareStudySearch([{ heading: "Rutas", items: rutas }]),
      "rust",
      5,
    )[0]!.items,
  ).toHaveLength(2);
});
