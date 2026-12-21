import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

const CAPACIDAD = 4;

export class HiveSim {
  bloques: (string | undefined)[][] = [];
  private huecos = new Set<string>();

  insertar(v: string) {
    for (const [b, bloque] of this.bloques.entries())
      for (const k of bloque.keys())
        if (this.huecos.delete(`${b}:${k}`)) {
          bloque[k] = v;
          return { b, k, reusa: true };
        }
    const ultimo = this.bloques.at(-1);
    const libre = ultimo?.indexOf(undefined) ?? -1;
    if (ultimo && libre >= 0) {
      ultimo[libre] = v;
      return { b: this.bloques.length - 1, k: libre, reusa: false };
    }
    const nuevo = Array.from<string | undefined>({ length: CAPACIDAD });
    nuevo[0] = v;
    this.bloques.push(nuevo);
    return { b: this.bloques.length - 1, k: 0, reusa: false };
  }

  borrar(v: string) {
    const d = this.donde(v);
    if (!d) return false;
    this.bloques[d.b]![d.k] = undefined;
    this.huecos.add(`${d.b}:${d.k}`);
    return true;
  }

  recorrer() {
    return this.bloques.flatMap((b) => b.filter((x) => x !== undefined));
  }

  donde(v: string) {
    for (const [b, bloque] of this.bloques.entries()) {
      const k = bloque.indexOf(v);
      if (k >= 0) return { b, k };
    }
    return undefined;
  }
}

function pintar(c: Cinta, h: HiveSim) {
  h.bloques.forEach((bloque, b) => {
    const id = `b${b}`;
    c.tira(
      id,
      `bloque ${b}`,
      bloque.map((v) => v ?? ""),
      false,
    );
    c.pintar(
      id,
      Object.fromEntries(
        bloque.flatMap((v, k) =>
          v === undefined ? [[k, "hueco" as const]] : [],
        ),
      ),
    );
  });
}

function vector(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const v = ["b1", "b2", "b3", "b4"];
  const codigo = [
    'std::vector<Bala> v{"b1", "b2", "b3", "b4"};',
    "Bala* p = &v[2];   // otro sistema guarda este puntero",
    "v.erase(v.begin() + 1);",
    "p->x;",
  ];
  g.paso(
    1,
    () => {
      c.tira("v", "v", v, false);
      c.marca("v", "p", 2);
      c.enfocar("v", 2);
    },
    "En un juego, las balas aparecen y desaparecen sin parar, y muchas estructuras guardan punteros a ellas. `p` mira a `b3`.",
  );
  g.pregunta(2, {
    pregunta: "`erase` borra `b2`. ¿A qué mira `p` después?",
    opciones: opciones([
      ["b4", "A `b4`: los de detrás se desplazaron"],
      ["b3", "Sigue en `b3`"],
    ]),
    respuesta: () => {
      const r = v.filter((x) => x !== "b2");
      return r[2]!;
    },
    pista: "`vector` no deja huecos.",
    acierto:
      "Un `vector` mueve elementos al borrar y al crecer, e invalida esos punteros.",
  });
  g.paso(
    2,
    () => {
      const r = v.filter((x) => x !== "b2");
      c.tira("v", "v", r, false);
      c.marca("v", "p", 2, true);
      c.enfocar("v", 2);
    },
    "Una lista enlazada no los invalida, pero tiene un nodo por elemento y mala localidad. Hace falta otra cosa.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

function bloques(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const h = new HiveSim();
  for (const v of ["b1", "b2", "b3", "b4", "b5"]) h.insertar(v);
  const codigo = [
    "std::hive<Bala> h;      // borrador de C++26",
    "Bala* p = &b3;",
    "borrar b2",
    "recorrer",
    'insertar "b6"',
  ];
  g.paso(
    0,
    () => {
      pintar(c, h);
      c.marca("b0", "p", 2);
    },
    "`std::hive`, del borrador de C++26, guarda los elementos en **bloques** de memoria. **Es un modelo**: `<hive>` no existe en Apple clang 21, y el tamaño de cada bloque lo elegimos aquí.",
  );
  g.pregunta(2, {
    pregunta: "Se borra `b2`. ¿Qué pasa con `b3`, al que mira `p`?",
    opciones: opciones([
      ["queda", "Se queda donde está"],
      ["mueve", "Se desplaza"],
    ]),
    respuesta: () => {
      const antes = h.donde("b3")!;
      h.borrar("b2");
      const ahora = h.donde("b3")!;
      return antes.k === ahora.k ? "queda" : "mueve";
    },
    pista: "Esa es la razón de ser del contenedor.",
    acierto:
      "Al borrar, el hueco se marca. Borrar e insertar son de tiempo constante.",
  });
  g.paso(
    2,
    () => {
      pintar(c, h);
      c.marca("b0", "p", 2);
    },
    "`b2` deja un hueco, y `b3` sigue en su sitio: `p` sigue valiendo.",
  );
  g.paso(
    3,
    () => {
      c.salida = [h.recorrer().join(" ")];
    },
    "El recorrido salta los huecos, y va por bloques: mejor localidad que una lista.",
  );
  g.pregunta(4, {
    pregunta: "Insertas `b6`. ¿Dónde cae?",
    opciones: opciones([
      ["hueco", "Puede reutilizar el hueco"],
      ["final", "Siempre al final"],
    ]),
    respuesta: () => (h.insertar("b6").reusa ? "hueco" : "final"),
    pista: "El hueco ya está reservado.",
    acierto:
      "Por eso `hive` no promete orden: el contenedor elige dónde va cada elemento.",
  });
  g.paso(
    4,
    () => {
      pintar(c, h);
      c.marca("b0", "p", 2);
      c.salida = [h.recorrer().join(" ")];
    },
    "Viene de `plf::colony`, de Matt Bentley. `flat_map` y `mdspan` eran de C++23; `inplace_vector` y `hive` son del borrador de C++26.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export const CAPITULOS_HIVE = { vector, bloques } as const;
export type CapituloHive = keyof typeof CAPITULOS_HIVE;

export const BALAS = ["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9"];

export const semillaHive = () => {
  const h = new HiveSim();
  for (const v of BALAS.slice(0, 5)) h.insertar(v);
  return h;
};

export function operarHive(h: HiveSim, op: "insertar" | "borrar", v: string) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const logros = new Set<string>();
  const antes = h.donde("b3");
  g.paso(0, () => {
    let dice: string;
    if (op === "borrar") {
      const hubo = h.borrar(v);
      dice = hubo ? `\`${v}\` deja un hueco.` : `\`${v}\` no está.`;
      if (hubo) logros.add("hueco");
    } else if (h.donde(v)) {
      dice = `\`${v}\` ya está.`;
    } else {
      const r = h.insertar(v);
      const nuevo = !r.reusa && r.k === 0;
      dice = r.reusa
        ? `Reutilizó un hueco del bloque ${r.b}.`
        : nuevo
          ? `Abrió el bloque ${r.b}.`
          : `Entró en un lugar libre del bloque ${r.b}.`;
      if (r.reusa) logros.add("reusa");
      if (nuevo) logros.add("nuevo");
    }
    pintar(c, h);
    const ahora = h.donde("b3");
    if (ahora) c.marca(`b${ahora.b}`, "p", ahora.k);
    if (antes && ahora && antes.k === ahora.k && antes.b === ahora.b)
      c.cuenta("p sigue en", `bloque ${ahora.b}, lugar ${ahora.k}`);
    c.salida = [h.recorrer().join(" ")];
    return dice;
  });
  return {
    pasos: g.pasos.map((p) => ({
      ...p,
      codigo: [op === "borrar" ? `borrar ${v}` : `insertar ${v}`],
    })),
    logros,
  };
}
