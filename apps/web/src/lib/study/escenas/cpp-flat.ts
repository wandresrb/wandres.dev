import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

export class FlatSim {
  claves: string[] = [];
  valores: number[] = [];

  lugar(k: string) {
    let a = 0;
    let b = this.claves.length;
    while (a < b) {
      const m = Math.floor((a + b) / 2);
      if (this.claves[m]! < k) a = m + 1;
      else b = m;
    }
    return a;
  }

  insertar(k: string, v: number) {
    const i = this.lugar(k);
    if (this.claves[i] === k) {
      this.valores[i] = v;
      return { i, desplazados: 0, nueva: false };
    }
    const desplazados = this.claves.length - i;
    this.claves.splice(i, 0, k);
    this.valores.splice(i, 0, v);
    return { i, desplazados, nueva: true };
  }

  buscar(k: string) {
    const miradas: number[] = [];
    let a = 0;
    let b = this.claves.length;
    while (a < b) {
      const m = Math.floor((a + b) / 2);
      miradas.push(m);
      if (this.claves[m] === k) return { miradas, i: m };
      if (this.claves[m]! < k) a = m + 1;
      else b = m;
    }
    return { miradas, i: -1 };
  }
}

function mesa() {
  const c = new Cinta();
  const f = new FlatSim();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const pintar = () => {
    c.tira("k", "claves, ordenadas", f.claves, false);
    c.tira("v", "valores, en la misma posición", f.valores, false);
  };
  return { c, f, g, pintar };
}

const DISPOSICION = [
  "std::flat_map<std::string, int> m;",
  'm["b"] = 2;',
  'm["a"] = 1;',
  'm.insert({"c", 3});',
  'for (auto&& [k, v] : m) std::print("{}={} ", k, v);',
];

function disposicion(): PasoCeldas[] {
  const { c, f, g, pintar } = mesa();
  g.paso(
    0,
    pintar,
    "En Estructuras de datos viste el array ordenado como diccionario. `std::flat_map` es eso, con la interfaz de un diccionario. Por dentro guarda **dos** secuencias, por defecto dos `std::vector`.",
  );
  g.paso(
    1,
    () => {
      f.insertar("b", 2);
      pintar();
    },
    "Un elemento: `b` a la izquierda, `2` a la derecha.",
  );
  g.pregunta(2, {
    pregunta: 'Llega `m["a"] = 1`. ¿Qué pasa con `b`?',
    opciones: opciones([
      ["mueve", "Se desplaza un lugar, en los dos arrays"],
      ["queda", "Se queda: `a` va detrás"],
    ]),
    respuesta: () => (f.claves[0] === "a" ? "mueve" : "queda"),
    pista: "Las claves deben quedar ordenadas.",
    acierto: "Insertar desplaza: O(n).",
  });
  g.paso(
    2,
    () => {
      const r = f.insertar("a", 1);
      pintar();
      c.cuenta("desplazados", r.desplazados);
    },
    "Cada inserción desplaza lo que queda a su derecha, en las dos secuencias.",
  );
  g.paso(
    3,
    () => {
      const r = f.insertar("c", 3);
      pintar();
      c.cuenta("desplazados", r.desplazados);
    },
    "Al final no se desplaza nada.",
  );
  g.paso(
    4,
    () => {
      c.salida.push(f.claves.map((k, i) => `${k}=${f.valores[i]}`).join(" "));
      c.pintar("k", "foco");
      c.pintar("v", "foco");
    },
    "Recorrer es leer memoria contigua, sin punteros: un `std::map` reserva un nodo con sus punteros por cada elemento. Salida real de `biblioteca.cpp`.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: DISPOSICION }));
}

const ORDENADAS = ["b", "d", "f", "h", "j", "l", "n"];

function buscar(): PasoCeldas[] {
  const { c, f, g, pintar } = mesa();
  ORDENADAS.forEach((k, i) => f.insertar(k, i));
  const r = f.buscar("l");
  const codigo = ['auto it = m.find("l");'];
  g.paso(
    0,
    pintar,
    "Buscar es una **búsqueda binaria**, O(log n), sobre memoria contigua.",
  );
  g.pregunta(0, {
    pregunta: "Son 7 claves. ¿Cuántas mira para encontrar `l`?",
    opciones: opciones([
      ["2", "2"],
      ["3", "3"],
      ["6", "6"],
    ]),
    respuesta: () => String(r.miradas.length),
    pista: "Empieza por el centro, `h`, y descarta la mitad.",
    acierto:
      "Un `std::map` también hace O(log n), pero saltando por la memoria.",
  });
  r.miradas.forEach((p, k) =>
    g.paso(
      0,
      () => {
        c.sinMarcas("k");
        c.marca("k", "mira", p);
        c.enfocar("k", p);
      },
      k === r.miradas.length - 1
        ? `Encontrada en la posición ${p}. Su valor está en la misma posición del otro array.`
        : `Mira \`${f.claves[p]}\` y descarta la mitad.`,
    ),
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

function invalidar(): PasoCeldas[] {
  const { c, f, g, pintar } = mesa();
  f.insertar("b", 2);
  f.insertar("c", 3);
  const codigo = [
    'auto it = m.find("c");',
    'm["a"] = 1;',
    "it->second;   // cuidado",
  ];
  g.paso(
    0,
    () => {
      pintar();
      c.marca("k", "it", 1);
    },
    "En `std::map`, un iterador sigue siendo válido tras insertar: el nodo no se mueve.",
  );
  g.pregunta(1, {
    pregunta: "En `flat_map`, ¿sigue valiendo `it` tras insertar?",
    opciones: opciones([
      ["no", "No se garantiza nada"],
      ["si", "Sí"],
    ]),
    respuesta: () => "no",
    pista: "Insertar desplaza elementos, y puede realojar los dos arrays.",
    acierto: "Es la misma invalidación del vector.",
  });
  g.paso(
    1,
    () => {
      f.insertar("a", 1);
      pintar();
      c.marca("k", "it", 1, true);
    },
    "`it` no se movió, y los datos sí. La decisión es la de siempre: si se construye una vez y se lee mucho, `flat_map` suele ganar. Si se inserta y se borra sin parar con muchos elementos, no. `std::flat_set` es la misma idea, sin valores.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export const CAPITULOS_FLAT = { disposicion, buscar, invalidar } as const;
export type CapituloFlat = keyof typeof CAPITULOS_FLAT;

export const CLAVES_LIBRES = ["a", "d", "g", "k", "m", "z"];

export function operarFlat(f: FlatSim, op: "insertar" | "buscar", k: string) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const logros = new Set<string>();
  const codigo = [
    op === "insertar" ? `m["${k}"] = ${f.claves.length};` : `m.find("${k}");`,
  ];
  g.paso(0, () => {
    if (op === "insertar") {
      const r = f.insertar(k, f.claves.length);
      c.tira("k", "claves, ordenadas", f.claves, false);
      c.tira("v", "valores, en la misma posición", f.valores, false);
      c.enfocar("k", r.i);
      c.enfocar("v", r.i);
      c.cuenta("desplazados", r.desplazados);
      if (r.nueva && r.i === 0 && f.claves.length > 2) logros.add("inicio");
      if (r.nueva && r.desplazados === 0 && f.claves.length > 2)
        logros.add("final");
      return r.nueva
        ? `Desplazó ${r.desplazados}.`
        : "Ya estaba: solo cambió su valor.";
    }
    const r = f.buscar(k);
    c.tira("k", "claves, ordenadas", f.claves, false);
    c.tira("v", "valores, en la misma posición", f.valores, false);
    c.cuenta("miradas", r.miradas.length);
    if (r.i >= 0) c.enfocar("k", r.i);
    else logros.add("falta");
    return r.i >= 0
      ? `Encontrada tras mirar ${r.miradas.length}.`
      : `No está: miró ${r.miradas.length} y no quedó dónde buscar.`;
  });
  return { pasos: g.pasos.map((p) => ({ ...p, codigo })), logros };
}
