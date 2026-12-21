import { produceWithPatches, applyPatches, enablePatches } from "immer"
enablePatches()   // el plugin no viene activo por defecto

const base = { doc: { titulo: "borrador", tags: ["a"] }, vistas: 0 }

const [siguiente, parches, inversos] = produceWithPatches(base, (d) => {
  d.doc.titulo = "final"
  d.doc.tags.push("b")
})

// parches:
//   [ { op: "replace", path: [ "doc", "titulo" ], value: "final" },
//     { op: "add",     path: [ "doc", "tags", 1 ], value: "b" } ]
// inversos:
//   [ { op: "replace", path: [ "doc", "titulo" ], value: "borrador" },
//     { op: "remove",  path: [ "doc", "tags", 1 ] } ]
