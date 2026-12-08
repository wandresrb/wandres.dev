import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import type { Enlace, FotoFichas } from "./cpp-fichas";
import { Grabador, type PasoTraza } from "./cpp-traza";

export interface FotoCaja extends FotoFichas {
  salida: readonly string[];
}
export type PasoCaja = PasoTraza<FotoCaja>;

export type Figura = "Cuadrado" | "Poligono";

interface Modelo {
  id: string;
  tipo: Figura;
  medidas: number[];
}

const area = (m: Modelo) =>
  m.tipo === "Cuadrado"
    ? m.medidas[0]! * m.medidas[0]!
    : Math.trunc((m.medidas[0]! * m.medidas[1]!) / 2);

const textoMedidas = (m: Modelo) =>
  m.tipo === "Cuadrado"
    ? `l = ${m.medidas[0]}`
    : `base ${m.medidas[0]}, alto ${m.medidas[1]}`;

export type Copia = "clonar" | "compartir";

export class Caja {
  private modelos = new Map<string, Modelo>();
  private cajas: { nombre: string; modelo: string }[] = [];
  private ids = 0;
  private foco: string | undefined;
  salida: string[] = [];

  constructor(readonly copia: Copia = "clonar") {}

  crear(nombre: string, tipo: Figura, medidas: number[]) {
    const id = `m${++this.ids}`;
    this.modelos.set(id, { id, tipo, medidas });
    this.cajas.push({ nombre, modelo: id });
    this.foco = id;
    return `El constructor conoce \`T\`: crea un \`Modelo<${tipo}>\` en el montón.`;
  }

  private de(nombre: string) {
    return this.cajas.find((c) => c.nombre === nombre)!;
  }

  copiar(nombre: string, de: string) {
    const origen = this.modelos.get(this.de(de).modelo)!;
    if (this.copia === "compartir") {
      this.cajas.push({ nombre, modelo: origen.id });
      this.foco = origen.id;
      return "Copiar un `shared_ptr` copia el puntero: hay un objeto y dos nombres.";
    }
    const id = `m${++this.ids}`;
    this.modelos.set(id, { ...origen, id, medidas: [...origen.medidas] });
    this.cajas.push({ nombre, modelo: id });
    this.foco = id;
    return `\`clonar\` corre dentro de \`Modelo<${origen.tipo}>\`, donde el tipo sí se conoce, y crea otro objeto.`;
  }

  escalar(nombre: string, k: number) {
    const m = this.modelos.get(this.de(nombre).modelo)!;
    m.medidas = m.medidas.map((x) => x * k);
    this.foco = m.id;
    return `\`${nombre}.escala(${k})\` cambia el \`Modelo\` al que apunta.`;
  }

  area(nombre: string) {
    return area(this.modelos.get(this.de(nombre).modelo)!);
  }

  dueños(nombre: string) {
    const id = this.de(nombre).modelo;
    return this.cajas.filter((c) => c.modelo === id).length;
  }

  foto(): FotoCaja {
    const enlaces: Enlace[] = this.cajas.map((c) => ({
      desde: `c-${c.nombre}`,
      hacia: c.modelo,
    }));
    return {
      zonas: [
        {
          id: "fuera",
          titulo: "Por fuera: Dibujable",
          fichas: this.cajas.map((c) => ({
            id: `c-${c.nombre}`,
            titulo: c.nombre,
            lineas: [`${TAMANO} bytes`, "Concepto*"],
          })),
        },
        {
          id: "monton",
          titulo: "En el montón",
          fichas: [...this.modelos.values()].map((m) => ({
            id: m.id,
            titulo: `Modelo<${m.tipo}>`,
            lineas: [textoMedidas(m), `área ${area(m)}`],
            estado: m.id === this.foco ? ("nueva" as const) : ("base" as const),
          })),
        },
      ],
      enlaces,
      salida: [...this.salida],
    };
  }
}

export const TAMANO = 8;

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));
const con = (p: PasoCaja[], codigo: readonly string[]) =>
  p.map((x) => ({ ...x, codigo }));

function pasosConstruir() {
  const c = new Caja();
  const g = new Grabador<FotoCaja>(() => c.foto());
  g.paso(
    0,
    () => {},
    "`lista` guarda `Dibujable`, y todos miden lo mismo: un puntero.",
  );
  g.pregunta(1, {
    pregunta:
      "`Dibujable` no es una plantilla: solo lo es su constructor. ¿Dónde se pierde `T`?",
    opciones: opciones([
      ["constructor", "Al guardar el `Concepto*`, al salir del constructor"],
      ["llamada", "En `valor.area()`, dentro de `Modelo`"],
      ["nunca", "En ninguna parte: `Dibujable` conserva `T`"],
    ]),
    pista: "¿Quién conoce `T` cuando el constructor ya terminó?",
    acierto:
      "**Ahí se borra el tipo.** Fuera del constructor, nadie conoce `T`, salvo el propio `Modelo<T>`.",
    respuesta: () => "constructor",
  });
  g.paso(1, () => c.crear("a", "Cuadrado", [3]));
  g.paso(
    2,
    () => c.crear("b", "Poligono", [4, 5]),
    "Otro `T`, otro `Modelo`, y por fuera el mismo tipo. `Poligono` no hereda de nada: solo tiene `area()`.",
  );
  return con(g.pasos, [
    "std::vector<Dibujable> lista;",
    "lista.push_back(Cuadrado{3});",
    "lista.push_back(Poligono{4, 5});",
  ]);
}

function pasosLlamar() {
  const c = new Caja();
  c.crear("a", "Cuadrado", [3]);
  const g = new Grabador<FotoCaja>(() => c.foto());
  g.paso(0, () => {}, "`lista[0].area()` llama a `Dibujable::area`.");
  g.paso(1, () => {}, "Sigue `p_`, un puntero a `Concepto`.");
  g.pregunta(2, {
    pregunta:
      "La tabla virtual del objeto lleva a su `area`. ¿Dónde se conoce que es un `Cuadrado`?",
    opciones: opciones([
      ["modelo", "En `Modelo<Cuadrado>::area`"],
      ["dibujable", "En `Dibujable::area`"],
    ]),
    pista: "`Dibujable` ya no sabe qué es `T`.",
    acierto: "`Modelo<Cuadrado>` guarda el `T`, y llama a `valor.area()`.",
    respuesta: () => "modelo",
  });
  g.paso(
    3,
    () => {
      c.salida.push(String(c.area("a")));
    },
    "Dos saltos por una llamada: el que lleva a la tabla y el de `Modelo` a `Cuadrado`, que el compilador sí puede incrustar.",
  );
  return con(g.pasos, [
    "int area() const { return p_->area(); }           // Dibujable",
    "virtual int area() const = 0;                     // Concepto",
    "int area() const override { return valor.area(); }  // Modelo<T>",
    "int area() const { return l * l; }                // Cuadrado",
  ]);
}

function correrCopia(copia: Copia) {
  const c = new Caja(copia);
  const g = new Grabador<FotoCaja>(() => c.foto());
  g.paso(0, () => c.crear("a", "Cuadrado", [3]));
  g.paso(1, () => c.copiar("b", "a"));
  g.pregunta(2, {
    pregunta: "`b.escala(2)`. ¿Cuánto da `a.area()`?",
    opciones: opciones([
      ["9", "9: `a` no cambia"],
      ["36", "36: `a` cambia también"],
    ]),
    pista: "Mira a cuántos `Modelo` apuntan las dos flechas.",
    acierto:
      copia === "clonar"
        ? "`clonar` crea otro objeto: se comporta como un valor."
        : "Escalar `b` cambió `a`: `Dibujable` dejó de ser un valor.",
    respuesta: () => String(c.area("a")),
  });
  g.paso(2, () => c.escalar("b", 2));
  g.paso(
    3,
    () => {
      c.salida.push(`${c.area("a")} ${c.area("b")}`);
    },
    copia === "clonar"
      ? "`clonar` crea otro objeto: cada uno tiene su cuadrado."
      : "Compartir solo es seguro si el objeto es inmutable.",
  );
  return {
    pasos: con(g.pasos, [
      "Dibujable a = Cuadrado{3};",
      copia === "clonar"
        ? "Dibujable b = a;   // clonar"
        : "Dibujable b = a;   // shared_ptr",
      "b.escala(2);",
      'std::println("{} {}", a.area(), b.area());',
    ]),
    caja: c,
  };
}

export const CAPITULOS = {
  construir: pasosConstruir,
  llamar: pasosLlamar,
  clonar: () => correrCopia("clonar").pasos,
  compartir: () => correrCopia("compartir").pasos,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

export type Operacion = "cuadrado" | "poligono" | "copiar" | "escalar";

export class BancoCaja {
  caja: Caja;
  logros = new Set<string>();
  private nombres: string[] = [];
  codigo: string[] = [];
  constructor(readonly copia: Copia) {
    this.caja = new Caja(copia);
  }
  inicio(texto: string): PasoCaja {
    return { texto, lineas: [], foto: this.caja.foto(), codigo: [] };
  }
  private nuevo() {
    const n = String.fromCharCode(97 + this.nombres.length);
    this.nombres.push(n);
    return n;
  }
  operar(op: Operacion): PasoCaja {
    const ultimo = this.nombres.at(-1);
    let texto: string;
    if (op === "cuadrado" || op === "poligono" || !ultimo) {
      const n = this.nuevo();
      const tipo: Figura = op === "poligono" ? "Poligono" : "Cuadrado";
      const medidas = tipo === "Cuadrado" ? [3] : [4, 5];
      texto = this.caja.crear(n, tipo, medidas);
      this.codigo.push(`Dibujable ${n} = ${tipo}{${medidas.join(", ")}};`);
      this.tipos.push(tipo);
      if (new Set(this.tipos).size > 1) this.logros.add("mezcla");
    } else if (op === "copiar") {
      const n = this.nuevo();
      texto = this.caja.copiar(n, ultimo);
      this.codigo.push(`Dibujable ${n} = ${ultimo};`);
      if (this.caja.dueños(n) === 1) this.logros.add("copia");
    } else {
      const antes = this.nombres.map((n) => this.caja.area(n));
      texto = this.caja.escalar(ultimo, 2);
      this.codigo.push(`${ultimo}.escala(2);`);
      const cambiados = this.nombres.filter(
        (n, k) => this.caja.area(n) !== antes[k],
      );
      if (cambiados.length > 1) this.logros.add("compartido");
      if (this.copia === "clonar" && this.nombres.length > 1)
        this.logros.add("aparte");
    }
    return {
      texto,
      lineas: [this.codigo.length - 1],
      foto: this.caja.foto(),
      codigo: [...this.codigo],
    };
  }
  private tipos: Figura[] = [];
}

export const MEDIDO = { virtual: 747, variant: 693, directo: 9 };

function escenario() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  return { c, g };
}

export function pasosCosto(): PasoCeldas[] {
  const { c, g } = escenario();
  g.paso(
    0,
    () => {
      c.tira(
        "punteros",
        "vector de unique_ptr: cada uno lleva a otro sitio",
        ["→", "→", "→", "→"],
        false,
      );
    },
    "Con `virtual`, la lista guarda punteros. Cada objeto vive en otro sitio del montón.",
  );
  g.paso(
    1,
    () => {
      c.tira(
        "variant",
        "vector de variant: los objetos, seguidos",
        ["Q 3", "C 2", "Q 1", "C 4"],
        false,
      );
      c.pintar("variant", "queda");
    },
    "`std::variant` guarda en el mismo objeto cualquiera de sus tipos, sin montón y sin punteros. `std::visit` llama a la lambda con el que haya dentro.",
  );
  g.paso(
    2,
    () => {
      c.barras.push({
        nombre: "virtual",
        valor: MEDIDO.virtual,
        texto: `${MEDIDO.virtual} ms`,
      });
      c.barras.push({
        nombre: "variant",
        valor: MEDIDO.variant,
        texto: `${MEDIDO.variant} ms`,
      });
    },
    "Un millón de figuras en orden al azar, 200 pasadas. Aquí `variant` apenas gana: elegir la rama al azar sigue siendo difícil de predecir.",
  );
  g.pregunta(3, {
    pregunta:
      "Un `vector` de cuadrados, sin elegir nada en ejecución. ¿Cuánto tarda?",
    opciones: opciones([
      ["parecido", "Parecido: es la misma suma"],
      ["mucho-menos", "Decenas de veces menos"],
    ]),
    pista: "El compilador ve la función entera y puede incrustarla.",
    acierto:
      "Esa es la pérdida grande de `virtual`: sin incrustar no hay optimización que cruce la llamada.",
    respuesta: () =>
      MEDIDO.virtual > 20 * MEDIDO.directo ? "mucho-menos" : "parecido",
  });
  g.paso(
    3,
    () => {
      c.barras.push({
        nombre: "directo, solo cuadrados",
        valor: MEDIDO.directo,
        texto: `${MEDIDO.directo} ms`,
      });
    },
    "Hace un trabajo más simple, y por eso no es una comparación justa con los otros dos, pero muestra el techo. En esta máquina, con `-O2`.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "for (const auto& p : a) s += p->area();",
      "for (const auto& x : b) s += std::visit(area, x);",
      "",
      "for (const auto& x : d) s += x.area();",
    ],
  }));
}

export const CASOS = [
  {
    caso: "Tipos conocidos al compilar, máxima velocidad.",
    usa: "plantillas",
  },
  {
    caso: "Un mensaje de red: siempre uno de cuatro tipos fijos, millones por segundo.",
    usa: "variant",
  },
  {
    caso: "Complementos: terceros añaden tipos en bibliotecas que tú no compilas.",
    usa: "virtual",
  },
] as const;

export function pasosElegir(): PasoCeldas[] {
  const { c, g } = escenario();
  for (const k of CASOS) {
    g.pregunta([], {
      pregunta: k.caso,
      opciones: opciones([
        ["plantillas", "Plantillas"],
        ["variant", "`std::variant`"],
        ["virtual", "`virtual`"],
      ]),
      pista: "¿El conjunto de tipos es cerrado? ¿Cuándo se conoce cada uno?",
      acierto: `\`${k.usa}\`.`,
      respuesta: () => k.usa,
    });
    g.paso(
      [],
      () => {
        c.cuenta(
          k.usa,
          k.usa === "plantillas"
            ? "al compilar"
            : k.usa === "variant"
              ? "conjunto cerrado"
              : "conjunto abierto",
        );
      },
      k.usa === "plantillas"
        ? "El tipo se conoce al compilar, y hay una instancia por tipo."
        : k.usa === "variant"
          ? "Conjunto cerrado y caliente. A cambio, añadir un tipo obliga a recompilar a todos."
          : "Solo `virtual` deja añadir tipos sin recompilar.",
    );
  }
  return g.pasos.map((p) => ({ ...p, codigo: [] }));
}

const AREA: Record<string, (a: number, b: number) => number> = {
  Cuadrado: (a) => a * a,
  Circulo: (a) => 3 * a * a,
  Triangulo: (a, b) => (a * b) / 2,
};

export function total(lista: readonly (readonly [string, number, number?])[]) {
  return lista.reduce((s, [t, a, b]) => s + AREA[t]!(a, b ?? 0), 0);
}

function pasosTotal(): PasoCeldas[] {
  const { c, g } = escenario();
  const correr = (
    id: string,
    lista: readonly (readonly [string, number, number?])[],
    linea: number,
  ) => {
    let suma = 0;
    lista.forEach(([t, a, b], k) =>
      g.paso(linea, () => {
        suma += AREA[t]!(a, b ?? 0);
        c.sinMarcas(id);
        c.marca(id, "f", k);
        c.cuenta("suma", suma);
        return `\`f->area()\` corre la versión de \`${t}\`: suma ${AREA[t]!(a, b ?? 0)}.`;
      }),
    );
  };
  const dos = [
    ["Cuadrado", 3],
    ["Circulo", 2],
  ] as const;
  const tres = [...dos, ["Triangulo", 4, 3]] as const;
  g.paso(
    [],
    () => {
      c.tira(
        "a",
        "lista: punteros a Figura",
        ["Cuadrado 3", "Circulo 2"],
        false,
      );
    },
    "La lista guarda punteros a `Figura`, todos del mismo tamaño, y cada uno apunta a un objeto de cualquier derivada.",
  );
  correr("a", dos, 2);
  g.pregunta(0, {
    pregunta: "Añades `Triangulo` a la lista. ¿Qué cambia en `total`?",
    opciones: [
      { id: "nada", texto: "Nada" },
      { id: "caso", texto: "Hay que añadir un caso" },
    ],
    pista: "`total` solo llama a `area()`.",
    acierto: "Nada. Añadir un tipo no toca esta función.",
    respuesta: () => (total(tres) === 27 ? "nada" : "caso"),
  });
  g.paso(
    [],
    () => {
      c.cuenta("suma", 0);
      c.tira(
        "b",
        "la misma función, con otro tipo",
        ["Cuadrado 3", "Circulo 2", "Triangulo 4 3"],
        false,
      );
    },
    "Otra lista, con un tipo que `total` nunca vio.",
  );
  correr("b", tres, 2);
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "int total(const std::vector<std::unique_ptr<Figura>>& lista) {",
      "    int suma = 0;",
      "    for (const auto& f : lista) suma += f->area();",
      "    return suma;",
      "}",
    ],
  }));
}

export const CAPITULOS_DECIDIR = {
  total: pasosTotal,
  costo: pasosCosto,
  elegir: pasosElegir,
};
export type CapituloDecidir = keyof typeof CAPITULOS_DECIDIR;
