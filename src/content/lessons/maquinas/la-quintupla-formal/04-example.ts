type Estado = "q0" | "q1" | "sumidero"
type Simbolo = "a" | "b"

// delta total: el Record obliga a declarar TODOS los pares estado-simbolo
const delta: Record<Estado, Record<Simbolo, Estado>> = {
  q0:       { a: "q1",       b: "sumidero" },
  q1:       { a: "q1",       b: "q1" },
  sumidero: { a: "sumidero", b: "sumidero" },
}

const inicial: Estado = "q0"
const finales: ReadonlySet<Estado> = new Set<Estado>(["q1"])

// delta* como pliegue por la izquierda sobre la cadena
const deltaEstrella = (w: Simbolo[]): Estado => w.reduce((q, s) => delta[q][s], inicial)

const acepta = (w: Simbolo[]): boolean => finales.has(deltaEstrella(w))
