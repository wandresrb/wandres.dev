import {
  Grabador,
  type Fallo,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export interface CampoFoto {
  nombre: string;
  valor?: string | undefined;
  foco?: boolean;
}
export interface ReglaFoto {
  texto: string;
  cumple: boolean;
}
export type EstadoObjeto = "sin-objeto" | "naciendo" | "vivo" | "nunca-nacio";

export interface FotoObjeto {
  tipo: string;
  acceso: "public" | "private";
  estado: EstadoObjeto;
  campos: readonly CampoFoto[];
  locales: readonly CampoFoto[];
  reglas: readonly ReglaFoto[];
  dentroDe?: string;
  fallo?: Fallo;
  salida: readonly string[];
}
export type PasoObjeto = PasoTraza<FotoObjeto>;

export type Capitulo =
  | "abierto"
  | "privado"
  | "constructor"
  | "cero"
  | "lista"
  | "explicit"
  | "const"
  | "suma"
  | "intervalo"
  | "referencia"
  | "a-mano"
  | "defecto"
  | "crear"
  | "libre";

const pregunta = (
  texto: string,
  opciones: Record<string, string>,
  pista: string,
): Pregunta => ({
  pregunta: texto,
  opciones: Object.entries(opciones).map(([id, t]) => ({ id, texto: t })),
  pista,
});

const noCompila = (mensaje: string, norma: string): Fallo => ({
  id: "no-compila",
  titulo: `No compila: ${mensaje}`,
  norma,
});

export function mcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

type Regla = (c: Record<string, number>) => ReglaFoto[];
const reglasFraccion =
  (n: string, d: string): Regla =>
  (c) => [
    { texto: "el denominador no es cero", cumple: c[d] !== 0 },
    { texto: "el denominador es positivo", cumple: c[d]! > 0 },
    { texto: "está reducida", cumple: mcd(c[n]!, c[d]!) === 1 },
  ];
const reglasIntervalo: Regla = (c) => [
  { texto: "el inicio no pasa del fin", cumple: c.ini_! <= c.fin_! },
];

class Mesa {
  campos = new Map<string, number>();
  locales = new Map<string, number>();
  estado: EstadoObjeto = "sin-objeto";
  foco = "";
  dentro: string | undefined;
  fallo: Fallo | undefined;
  salida: string[] = [];

  constructor(
    readonly tipo: string,
    readonly regla: Regla,
    public acceso: FotoObjeto["acceso"],
    private nombres: readonly string[],
  ) {}

  poner(nombre: string, valor: number) {
    this.fallo = undefined;
    this.campos.set(nombre, valor);
    this.foco = nombre;
  }
  local(nombre: string, valor: number) {
    this.fallo = undefined;
    this.locales.set(nombre, valor);
    this.foco = nombre;
  }
  caer(f: Fallo) {
    this.fallo = f;
  }
  leer(nombre: string) {
    return this.campos.get(nombre) ?? this.locales.get(nombre)!;
  }

  foto = (): FotoObjeto => {
    const campo = (nombre: string, v?: number): CampoFoto => ({
      nombre,
      valor: v === undefined ? undefined : String(v),
      foco: this.foco === nombre,
    });
    const hay = this.campos.size === this.nombres.length;
    return {
      tipo: this.tipo,
      acceso: this.acceso,
      estado: this.estado,
      campos:
        this.estado === "sin-objeto" || this.estado === "nunca-nacio"
          ? []
          : this.nombres.map((n) => campo(n, this.campos.get(n))),
      locales: [...this.locales].map(([n, v]) => campo(n, v)),
      reglas: hay ? this.regla(Object.fromEntries(this.campos)) : [],
      salida: [...this.salida],
      ...(this.dentro && { dentroDe: this.dentro }),
      ...(this.fallo && { fallo: this.fallo }),
    };
  };
}

function constructor(
  m: Mesa,
  g: Grabador<FotoObjeto>,
  n0: number,
  d0: number,
  l: {
    firma: number;
    cero: number;
    signo: number;
    gira: number;
    g: number;
    n: number;
    d: number;
  },
  campos: readonly [string, string] = ["n_", "d_"],
) {
  m.campos.clear();
  m.estado = "naciendo";
  m.dentro = "el constructor";
  g.paso(l.firma, () => {
    m.local("n", n0);
    m.local("d", d0);
    return `Entra al constructor con n = ${n0} y d = ${d0}. El objeto todavía no existe para nadie.`;
  });
  g.paso(l.cero, () =>
    d0 === 0
      ? "`d == 0` se cumple: viene el `throw`."
      : `\`d == 0\` no se cumple: sigue.`,
  );
  if (d0 === 0) return false;
  g.paso(l.signo, () =>
    d0 < 0
      ? "`d < 0` se cumple: hay que pasar el signo al numerador."
      : "`d < 0` no se cumple: el signo ya está bien.",
  );
  if (d0 < 0)
    g.paso(l.gira, () => {
      m.local("n", -m.leer("n"));
      m.local("d", -m.leer("d"));
      return `Cambia los dos signos: n = ${m.leer("n")} y d = ${m.leer("d")}. La fracción vale lo mismo.`;
    });
  g.paso(l.g, () => {
    m.local("g", mcd(m.leer("n"), m.leer("d")));
    return `El máximo común divisor de ${m.leer("n")} y ${m.leer("d")} es ${m.leer("g")}.`;
  });
  g.paso(l.n, () => {
    m.poner(campos[0], m.leer("n") / m.leer("g"));
    return `${campos[0]} = ${m.leer("n")} / ${m.leer("g")}.`;
  });
  g.paso(l.d, () => {
    m.poner(campos[1], m.leer("d") / m.leer("g"));
    return `${campos[1]} = ${m.leer("d")} / ${m.leer("g")}.`;
  });
  return true;
}

function fin(m: Mesa) {
  m.locales.clear();
  m.dentro = undefined;
  m.foco = "";
}

const CLASE = [
  "class Fraccion {",
  "public:",
  "    Fraccion(long long n, long long d) {",
  '        if (d == 0) throw std::invalid_argument("cero");',
  "        if (d < 0) {",
  "            n = -n;  d = -d;",
  "        }",
  "        long long g = std::gcd(n, d);",
  "        n_ = n / g;",
  "        d_ = d / g;",
  "    }",
  "private:",
  "    long long n_;",
  "    long long d_;",
  "};",
];
const LINEAS = { firma: 2, cero: 3, signo: 4, gira: 5, g: 7, n: 8, d: 9 };
const nuevaFraccion = (acceso: FotoObjeto["acceso"] = "private") =>
  new Mesa("Fraccion", reglasFraccion("n_", "d_"), acceso, ["n_", "d_"]);

interface Programa {
  codigo: readonly string[];
  correr: (g: (m: Mesa) => Grabador<FotoObjeto>) => Grabador<FotoObjeto>;
}

function lista(m: Mesa, valores: Record<string, number>) {
  for (const [k, v] of Object.entries(valores)) m.poner(k, v);
  m.estado = "vivo";
  m.foco = "";
}

export const PROGRAMAS: Record<Exclude<Capitulo, "libre">, Programa> = {
  abierto: {
    codigo: [
      "struct Fraccion { long long num; long long den; };",
      "",
      "struct Fraccion f = {1, 2};",
      "",
      "/* en otro archivo, tres módulos más allá */",
      "f.den = 0;",
      "",
      "/* en un informe, mucho después */",
      "long long r = 100 / f.den;",
    ],
    correr(grabador) {
      const m = new Mesa(
        "struct Fraccion",
        reglasFraccion("num", "den"),
        "public",
        ["num", "den"],
      );
      const g = grabador(m);
      g.paso(
        [],
        () =>
          "Una fracción de C y sus tres reglas. Abajo se recalculan en cada paso.",
      );
      g.paso(2, () => {
        lista(m, { num: 1, den: 2 });
        m.foco = "den";
        return "1/2 cumple las tres reglas.";
      });
      g.pregunta(5, {
        ...pregunta(
          "Otra función, en otro archivo, escribe `f.den = 0`. ¿Lo impide el compilador?",
          { compila: "No: compila sin aviso", error: "Sí: da un error" },
          "En C, todos los campos de un `struct` están al alcance de todo el programa.",
        ),
        acierto: "Compila sin aviso. Nadie vigila la regla.",
        respuesta: () => (m.acceso === "public" ? "compila" : "error"),
      });
      g.paso(5, () => {
        m.poner("den", 0);
        return "El denominador es 0. Mira las reglas: dos se rompieron, y nada se quejó.";
      });
      g.paso(8, () => {
        m.foco = "den";
        m.caer({
          id: "division-cero",
          titulo: "División por cero, lejos de quien se equivocó",
          norma: "[expr.mul]",
        });
        return "El fallo aparece aquí, en un informe, muy lejos de la línea culpable.";
      });
      return g;
    },
  },
  privado: {
    codigo: [
      "class Fraccion {",
      "public:",
      "    long long num() const { return n_; }",
      "private:",
      "    long long n_;",
      "    long long d_;",
      "};",
      "",
      "long long x = f.num();",
      "f.d_ = 0;",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso([3, 4, 5], () => {
        lista(m, { n_: 1, d_: 2 });
        return "Los campos están bajo `private`. El candado del dibujo significa eso.";
      });
      g.paso(8, () => {
        m.foco = "n_";
        return "`num()` es público y es de la clase, así que puede leer `n_` y devolverte una copia.";
      });
      g.pregunta(9, {
        ...pregunta(
          "Ahora el mismo `f.d_ = 0`, escrito fuera de la clase. ¿Qué pasa?",
          {
            error: "No compila",
            compila: "Compila y escribe un 0",
            lanza: "Compila, y falla al ejecutarse",
          },
          "`private` lo revisa el compilador, antes de que el programa corra.",
        ),
        acierto:
          "No compila. El error sale en esa misma línea, no tres módulos después.",
        respuesta: () => (m.fallo ? "error" : "compila"),
      });
      g.paso(9, () => {
        m.caer(
          noCompila("'d_' is a private member of 'Fraccion'", "[class.access]"),
        );
        return "El mensaje real de clang. El objeto no cambió, porque este programa ni siquiera existe.";
      });
      return g;
    },
  },
  constructor: {
    codigo: [...CLASE, "", "Fraccion f(6, -8);"],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(
        16,
        () =>
          "`f` pide nacer con 6 y -8. Las reglas todavía no se pueden mirar.",
      );
      constructor(m, g, 6, -8, LINEAS);
      g.pregunta(16, {
        ...pregunta(
          "Termina el constructor. ¿Qué fracción queda?",
          { "-3/4": "-3/4", "3/-4": "3/-4", "6/-8": "6/-8" },
          "Mira `n_` y `d_` en el dibujo.",
        ),
        acierto: "-3/4 cumple las tres reglas, y las cumplirá toda su vida.",
        respuesta: () => `${m.leer("n_")}/${m.leer("d_")}`,
      });
      g.paso(16, () => {
        fin(m);
        m.estado = "vivo";
        return "Nace. Los locales `n`, `d` y `g` desaparecen; quedan los campos.";
      });
      return g;
    },
  },
  cero: {
    codigo: [...CLASE, "", "Fraccion f(1, 0);", 'std::println("{}", f.den());'],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      constructor(m, g, 1, 0, LINEAS);
      g.pregunta(3, {
        ...pregunta(
          "El constructor lanza. ¿Qué queda después?",
          {
            nunca: "Ninguna `f`: el objeto nunca existió",
            mala: "Una `f` con denominador 0",
            vacia: "Una `f` con los campos a 0",
          },
          "Lanzar abandona el constructor antes de terminar. La vida empieza cuando termina.",
        ),
        acierto: "No queda objeto que comprobar: `f` nunca empezó su vida.",
        respuesta: () => (m.estado === "nunca-nacio" ? "nunca" : "mala"),
      });
      g.paso(3, () => {
        fin(m);
        m.estado = "nunca-nacio";
        m.caer({
          id: "lanza",
          titulo: "Lanza invalid_argument: el objeto nunca nace",
          norma: "[except.ctor]",
        });
        return "`throw` abandona el constructor y salta al `catch` que corresponda.";
      });
      g.paso(
        17,
        () =>
          "`println` no corre: el código que pedía la fracción ya salió de ahí.",
      );
      return g;
    },
  },
  defecto: {
    codigo: [
      "class Fraccion {",
      "    long long n_ = 0;",
      "    long long d_ = 1;",
      "public:",
      "    Fraccion() = default;",
      "    Fraccion(long long n, long long d);",
      "};",
      "",
      "Fraccion f;",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(5, () => {
        m.caer(
          noCompila(
            "no matching constructor for initialization of 'Fraccion'",
            "[class.default.ctor]",
          ),
        );
        return "Si una clase no declara ningún constructor, el compilador genera uno sin argumentos. En cuanto declaras uno, deja de generarlo: sin `Fraccion() = default;`, la línea `Fraccion f;` no compila.";
      });
      g.pregunta(8, {
        ...pregunta(
          "`= default` pide el constructor que habría generado el compilador. ¿Qué deja en `f`?",
          {
            base: "0/1, con los valores de la declaración",
            nada: "Nada definido",
          },
          "Mira los valores escritos en los campos.",
        ),
        acierto:
          "0/1, que cumple las tres reglas. Sin esos valores, `d_` nacería sin valor definido.",
        respuesta: () => (m.leer("d_") === 1 ? "base" : "nada"),
      });
      g.paso(8, () => {
        lista(m, { n_: 0, d_: 1 });
        return "`= delete`, que volverá en RAII, hace lo contrario: prohíbe una función.";
      });
      return g;
    },
  },
  crear: {
    codigo: [
      "class Fraccion {",
      "    Fraccion(long long n, long long d);",
      "public:",
      "    static std::optional<Fraccion> crear(long long n, long long d) {",
      "        if (d == 0) return std::nullopt;",
      "        return Fraccion(n, d);",
      "    }",
      "};",
      "",
      "auto a = Fraccion::crear(1, 0);",
      "auto b = Fraccion::crear(1, 2);",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(
        [1, 3],
        () =>
          "El constructor es privado. Por fuera solo queda `crear`, un método `static`: se llama sin tener un objeto.",
      );
      g.pregunta(9, {
        ...pregunta(
          "`crear(1, 0)`. ¿Qué recibe quien llama?",
          {
            vacio: "Un `std::optional` vacío",
            mala: "Una `Fraccion` con denominador 0",
            lanza: "Una excepción",
          },
          "Mira qué devuelve `crear` si `d == 0`.",
        ),
        acierto:
          "Un valor vacío. No hizo falta una excepción, y tampoco existe un objeto inválido.",
        respuesta: () => (m.estado === "nunca-nacio" ? "vacio" : "mala"),
      });
      g.paso(4, () => {
        m.estado = "nunca-nacio";
        return "`d == 0`: devuelve vacío. Sirve cuando el dato viene de fuera, como la entrada de un usuario, y fallar es normal.";
      });
      g.paso(5, () => {
        lista(m, { n_: 1, d_: 2 });
        return "`crear(1, 2)` construye dentro y devuelve el objeto. Lo verás en el tema de errores.";
      });
      return g;
    },
  },
  lista: {
    codigo: [
      "struct EnCuerpo {",
      "    Sonda s;",
      '    EnCuerpo() { s = "Ana"; }',
      "};",
      "struct EnLista {",
      "    Sonda s;",
      '    EnLista() : s("Ana") {}',
      "};",
      "",
      "EnCuerpo a;",
      "EnLista b;",
    ],
    correr(grabador) {
      const m = new Mesa("EnCuerpo", () => [], "public", []);
      const g = grabador(m);
      g.paso(9, () => {
        m.salida.push("en el cuerpo");
        return "`Sonda` imprime lo que le pasa, y `s` es un campo de ese tipo.";
      });
      g.paso(1, () => {
        m.salida.push("construye vacia");
        return "Antes de entrar al cuerpo, `s` ya se construyó. No la nombraste, así que nace vacía.";
      });
      g.paso(2, () => {
        m.salida.push("asigna Ana");
        return "Lo del cuerpo es una asignación posterior: dos trabajos.";
      });
      g.paso(10, () => {
        m.salida.push("en la lista");
        return "Ahora `EnLista`.";
      });
      g.pregunta(6, {
        ...pregunta(
          "Con la lista, ¿cuántas operaciones hace `s`?",
          { "1": "Una", "2": "Dos" },
          '`: s("Ana")` le dice cómo nacer antes del cuerpo.',
        ),
        acierto: "Una: nace directamente con su valor.",
        respuesta: () =>
          String(m.salida.slice(m.salida.indexOf("en la lista") + 1).length),
      });
      g.paso(6, () => {
        m.salida.push("construye con Ana");
        return "Un solo trabajo. Con un campo `const`, esta es la única manera.";
      });
      return g;
    },
  },
  explicit: {
    codigo: [
      "class Metros {",
      "public:",
      "    Metros(double v) : v_(v) {}",
      "private:",
      "    double v_;",
      "};",
      "void avanza(Metros m);",
      "",
      "avanza(5.0);",
    ],
    correr(grabador) {
      const m = new Mesa("Metros", () => [], "private", ["v_"]);
      const g = grabador(m);
      g.pregunta(8, {
        ...pregunta(
          "`avanza` pide `Metros` y recibe un `double`. ¿Compila?",
          { compila: "Sí", error: "No" },
          "Un constructor de un argumento también sirve de conversión.",
        ),
        acierto: "Compila. El compilador crea un `Metros` que nadie pidió.",
        respuesta: () => (m.estado === "vivo" ? "compila" : "error"),
      });
      g.paso(8, () => {
        lista(m, { v_: 5 });
        m.foco = "v_";
        return "Ese `Metros` salió de 5.0. Podrían ser segundos, y compilaría igual.";
      });
      const con = PROGRAMAS.explicit.codigo.map((l, k) =>
        k === 2 ? "    explicit Metros(double v) : v_(v) {}" : l,
      );
      g.paso(2, () => {
        m.estado = "sin-objeto";
        m.caer(
          noCompila(
            "no matching function for call to 'avanza'",
            "[class.conv.ctor]",
          ),
        );
        return "Con `explicit`, esa conversión queda prohibida. Es el error real de clang.";
      });
      g.pasos.at(-1)!.codigo = con;
      g.paso(8, () => {
        lista(m, { v_: 5 });
        m.foco = "v_";
        return "Ahora hay que decirlo: `avanza(Metros(5.0))`.";
      });
      g.pasos.at(-1)!.codigo = [...con.slice(0, -1), "avanza(Metros(5.0));"];
      return g;
    },
  },
  const: {
    codigo: [
      "class Fraccion {",
      "public:",
      "    long long num() const { return n_; }",
      "    /* ... */",
      "};",
      "",
      "void imprime(const Fraccion& f) {",
      '    std::println("{}", f.num());',
      "}",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(6, () => {
        lista(m, { n_: 1, d_: 2 });
        return "Por `const Fraccion&` solo se puede leer el objeto.";
      });
      g.paso(7, () => {
        m.foco = "n_";
        m.salida.push("1");
        return "`num()` promete no cambiar nada, así que se puede llamar.";
      });
      const sin = PROGRAMAS.const.codigo.map((l, k) =>
        k === 2 ? "    long long num() { return n_; }" : l,
      );
      g.pregunta(2, {
        ...pregunta(
          "Quita el `const` de `num()`. ¿Qué le pasa a `imprime`?",
          {
            error: "Deja de compilar",
            igual: "Sigue igual",
            copia: "Compila y hace una copia",
          },
          "Sin la promesa, el compilador debe suponer que `num()` puede cambiar el objeto.",
        ),
        acierto: "Deja de compilar, aunque `num()` no cambie nada de verdad.",
        respuesta: () => (m.fallo ? "error" : "igual"),
      });
      g.pasos.at(-1)!.codigo = sin;
      g.paso(7, () => {
        m.salida.length = 0;
        m.caer(
          noCompila(
            "'this' argument to member function 'num' has type 'const Fraccion', but function is not marked const",
            "[over.match.funcs]",
          ),
        );
        return "`this` es un puntero al objeto. Aquí apunta a algo `const`, y `num()` ya no lo acepta.";
      });
      g.pasos.at(-1)!.codigo = sin;
      return g;
    },
  },
  suma: {
    codigo: [
      "Fraccion operator+(const Fraccion& o) const {",
      "    return Fraccion(n_ * o.d_ + o.n_ * d_, d_ * o.d_);",
      "}",
      "",
      "Fraccion c = a + b;   // 1/2 + 1/2",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(4, () => {
        m.estado = "naciendo";
        m.dentro = "operator+";
        m.local("n", 1 * 2 + 1 * 2);
        m.local("d", 2 * 2);
        return "`a + b` se convierte en `a.operator+(b)`. Calcula 4 y 4, sin reducir nada.";
      });
      g.paso(1, () => {
        m.local("g", mcd(m.leer("n"), m.leer("d")));
        return "El constructor calcula el máximo común divisor: 4.";
      });
      g.pregunta(1, {
        ...pregunta(
          "Esos dos números van al constructor. ¿Qué fracción sale?",
          { "1/1": "1/1", "4/4": "4/4", "2/2": "2/2" },
          "El constructor siempre divide entre el máximo común divisor.",
        ),
        acierto: "1/1. La suma no tuvo que saber reducir.",
        respuesta: () => `${m.campos.get("n_")}/${m.campos.get("d_")}`,
      });
      g.paso(1, () => {
        m.poner("n_", m.leer("n") / m.leer("g"));
        m.poner("d_", m.leer("d") / m.leer("g"));
        return "Deja 1/1. El código que crea una fracción válida está en un solo sitio.";
      });
      g.paso(4, () => {
        fin(m);
        m.estado = "vivo";
        return "`c` nace por la misma puerta que cualquier otra fracción.";
      });
      return g;
    },
  },
  intervalo: {
    codigo: [
      "class Intervalo {",
      "public:",
      "    void mover(int d) {",
      "        ini_ += d;",
      "        fin_ += d;",
      "    }",
      "    void pon_fin(int fin) {",
      '        if (fin < ini_) throw std::invalid_argument("fin < ini");',
      "        fin_ = fin;",
      "    }",
      "private:",
      "    int ini_;",
      "    int fin_;",
      "};",
      "",
      "Intervalo i(2, 5);",
      "i.mover(10);",
      "i.pon_fin(1);",
    ],
    correr(grabador) {
      const m = new Mesa("Intervalo", reglasIntervalo, "private", [
        "ini_",
        "fin_",
      ]);
      const g = grabador(m);
      g.paso(15, () => {
        lista(m, { ini_: 2, fin_: 5 });
        return "Un intervalo cumple que su inicio nunca pasa de su fin.";
      });
      g.paso(3, () => {
        m.dentro = "mover";
        m.poner("ini_", m.leer("ini_") + 10);
        return "`ini_` llega a 12 y `fin_` sigue en 5: la regla se rompió por un instante, dentro de `mover`.";
      });
      g.pregunta(4, {
        ...pregunta(
          "¿Es esto un fallo de `mover`?",
          {
            no: "No: nadie de fuera mira entre esas dos líneas",
            si: "Sí: un método nunca puede romper la regla",
          },
          "Lo que cuenta es cómo queda el objeto cuando el método termina.",
        ),
        acierto: "No. Quien llama solo ve el objeto antes y después.",
        respuesta: () =>
          m.regla(Object.fromEntries(m.campos))[0]!.cumple ? "no" : "si",
      });
      g.paso(4, () => {
        m.poner("fin_", m.leer("fin_") + 10);
        return "`fin_` llega a 15. Al salir, la regla se cumple otra vez.";
      });
      g.paso(16, () => {
        m.dentro = undefined;
        m.foco = "";
        return "`mover` terminó. Salvo que otro hilo comparta el objeto, nadie vio el instante roto.";
      });
      g.pregunta(7, {
        ...pregunta(
          "`pon_fin(1)` no sirve, porque el inicio es 12. ¿Cómo queda el objeto?",
          {
            igual: "Como estaba: 12 y 15",
            medio: "Con `fin_` en 1",
          },
          "Mira el orden de las líneas de `pon_fin`.",
        ),
        acierto: "Como estaba. Primero comprueba y después cambia.",
        respuesta: () => (m.leer("fin_") === 15 ? "igual" : "medio"),
      });
      g.paso(7, () => {
        m.caer({
          id: "lanza",
          titulo: "Lanza invalid_argument: fin < ini",
          norma: "[except.throw]",
        });
        return "Lanza antes de tocar nada. Este orden es la semilla de las garantías del tema de errores.";
      });
      return g;
    },
  },
  referencia: {
    codigo: [
      "class Fraccion {",
      "public:",
      "    long long& den() { return d_; }",
      "private:",
      "    long long n_;",
      "    long long d_;",
      "};",
      "",
      "f.den() = 0;",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(2, () => {
        lista(m, { n_: 1, d_: 2 });
        return "Parece un método inocente. Fíjate en el `&` del tipo que devuelve.";
      });
      g.pregunta(8, {
        ...pregunta(
          "Los campos siguen privados. ¿Compila `f.den() = 0`?",
          {
            compila: "Sí, y escribe en el campo",
            error: "No: `d_` es privado",
            copia: "Sí, pero cambia solo una copia",
          },
          "Una referencia es otro nombre del campo mismo, no una copia.",
        ),
        acierto: "Compila. `private` protege el nombre `d_`, no el objeto.",
        respuesta: () => (m.leer("d_") === 0 ? "compila" : "error"),
      });
      g.paso(8, () => {
        m.poner("d_", 0);
        return "Con ese otro nombre se escribe directo en `d_`. La solución es devolver por valor o `const long long&`.";
      });
      return g;
    },
  },
  "a-mano": {
    codigo: [
      "Fraccion operator+(const Fraccion& o) const {",
      "    Fraccion r(1, 1);",
      "    r.n_ = n_ * o.d_ + o.n_ * d_;",
      "    r.d_ = d_ * o.d_;",
      "    return r;",
      "}",
      "",
      "Fraccion c = a + b;   // 1/2 + 1/2",
    ],
    correr(grabador) {
      const m = nuevaFraccion();
      const g = grabador(m);
      g.paso(1, () => {
        m.dentro = "operator+";
        lista(m, { n_: 1, d_: 1 });
        return "`r` nace bien, como 1/1.";
      });
      g.pregunta(2, {
        ...pregunta(
          "`r.n_` es privado. ¿Puede `operator+` escribirlo?",
          {
            si: "Sí: dentro de la clase hay acceso a los campos de cualquier objeto de esa clase",
            no: "No: solo a los de su propio objeto",
          },
          "`private` se decide por clase, no por objeto.",
        ),
        acierto: "Sí, y por eso el compilador no puede salvarte aquí.",
        respuesta: () => (m.leer("n_") === 4 ? "si" : "no"),
      });
      g.paso(2, () => {
        m.poner("n_", 4);
        return "Escribe 4, sin pasar por el constructor.";
      });
      g.paso(3, () => {
        m.poner("d_", 4);
        return "Queda 4/4: una `Fraccion` que viola su regla, creada por la propia clase.";
      });
      g.paso(4, () => {
        m.dentro = undefined;
        m.foco = "";
        return "`return r` no reduce nada. El invariante lo conoces tú, no el compilador.";
      });
      return g;
    },
  },
};

export function pasosDe(capitulo: Exclude<Capitulo, "libre">): PasoObjeto[] {
  const p = PROGRAMAS[capitulo];
  return p.correr((m) => new Grabador(m.foto)).pasos;
}

export const salidaDe = (capitulo: Exclude<Capitulo, "libre">) =>
  pasosDe(capitulo).at(-1)!.foto.salida;

export function fraccion(n: number, d: number) {
  const m = nuevaFraccion();
  const g = new Grabador(m.foto);
  if (!constructor(m, g, n, d, LINEAS)) return undefined;
  return [m.leer("n_"), m.leer("d_")] as const;
}

export type Operacion = "crear" | "escribir" | "referencia" | "abrir";

export class Banco {
  readonly m = nuevaFraccion();
  readonly codigo: string[] = [];
  readonly logros = new Set<string>();

  private paso(texto: string, linea: string, lineas = true): PasoObjeto {
    this.codigo.push(linea);
    return {
      texto,
      lineas: lineas ? [this.codigo.length - 1] : [],
      foto: this.m.foto(),
      codigo: [...this.codigo],
    };
  }

  inicio(texto: string): PasoObjeto {
    return { texto, lineas: [], foto: this.m.foto(), codigo: [] };
  }

  crear(n: number, d: number): PasoObjeto {
    const { m } = this;
    const linea = `Fraccion f(${n}, ${d});`;
    m.foco = "";
    m.fallo = undefined;
    if (d === 0) {
      m.campos.clear();
      m.estado = "nunca-nacio";
      m.caer({
        id: "lanza",
        titulo: "Lanza invalid_argument: el objeto nunca nace",
        norma: "[except.ctor]",
      });
      this.logros.add("lanza");
      return this.paso("El constructor lanzó: no hay ninguna `f`.", linea);
    }
    const signo = d < 0 ? -1 : 1;
    const g = mcd(n, d);
    m.estado = "vivo";
    m.campos.set("n_", (signo * n) / g);
    m.campos.set("d_", (signo * d) / g);
    if (d < 0) this.logros.add("signo");
    if (g !== 1) this.logros.add("reduce");
    return this.paso(
      `Queda ${m.leer("n_")}/${m.leer("d_")}: las reglas se cumplen.`,
      linea,
    );
  }

  escribir(): PasoObjeto {
    const { m } = this;
    const linea = "f.d_ = 0;";
    if (m.estado !== "vivo") return this.sinObjeto();
    if (m.acceso === "private") {
      m.foco = "d_";
      m.caer(
        noCompila("'d_' is a private member of 'Fraccion'", "[class.access]"),
      );
      this.logros.add("privado");
      return this.paso("El compilador lo rechaza: `d_` es privado.", linea);
    }
    m.poner("d_", 0);
    this.logros.add("publico");
    return this.paso(
      "Con los campos públicos, nada lo impide: la regla se rompió.",
      linea,
    );
  }

  referencia(): PasoObjeto {
    const { m } = this;
    if (m.estado !== "vivo") return this.sinObjeto();
    m.poner("d_", 0);
    if (m.acceso === "private") this.logros.add("fuga");
    return this.paso(
      "`den()` entrega otro nombre de `d_`: se rompió sin tocar `private`.",
      "f.den() = 0;",
    );
  }

  abrir(): PasoObjeto {
    const { m } = this;
    m.acceso = m.acceso === "private" ? "public" : "private";
    m.fallo = undefined;
    return this.paso(
      m.acceso === "public"
        ? "Los campos ahora son públicos. Cualquiera los toca."
        : "Los campos vuelven a ser privados.",
      m.acceso === "public"
        ? "// private: pasa a public:"
        : "// public: vuelve a private:",
      false,
    );
  }

  private sinObjeto(): PasoObjeto {
    return this.inicio("Primero necesitas una fracción viva.");
  }
}

export type Marca = "empata" | "decide" | "sin-mirar";
export interface CasillaFoto {
  nombre: string;
  a: number;
  b: number;
  marca?: Marca | undefined;
}
export interface FilaReescritura {
  escrito: string;
  prueba?: string | undefined;
  foco?: boolean;
}
export interface FotoComparar {
  a?: string;
  b?: string;
  casillas: readonly CasillaFoto[];
  resultado?: string;
  filas?: readonly FilaReescritura[];
  columnas?: readonly [string, string];
  lista?: readonly string[];
  fallo?: Fallo;
}
export type PasoComparar = PasoTraza<FotoComparar>;

export function lexicografico(
  nombres: readonly string[],
  a: readonly number[],
  b: readonly number[],
) {
  const k = nombres.findIndex((_, i) => a[i] !== b[i]);
  return { decide: k, orden: k < 0 ? 0 : Math.sign(a[k]! - b[k]!) };
}

export function pasosCampos(
  g: Grabador<FotoComparar>,
  estado: { foto: FotoComparar },
  linea: number,
  nombres: readonly string[],
  a: readonly number[],
  b: readonly number[],
) {
  const base = nombres.map((nombre, i) => ({
    nombre,
    a: a[i]!,
    b: b[i]!,
  }));
  const { decide, orden } = lexicografico(nombres, a, b);
  const hasta = decide < 0 ? nombres.length : decide + 1;
  for (let k = 0; k < hasta; k++) {
    const marcas = base.map((c, i) => ({
      ...c,
      marca: (i < k
        ? "empata"
        : i === k
          ? c.a === c.b
            ? "empata"
            : "decide"
          : "sin-mirar") as Marca,
    }));
    g.paso(linea, () => {
      estado.foto = { ...estado.foto, casillas: marcas };
      const c = base[k]!;
      return c.a === c.b
        ? `${c.nombre}: ${c.a} frente a ${c.b}. Empate, sigue.`
        : `${c.nombre}: ${c.a} frente a ${c.b}. Aquí se decide, y el resto ni se mira.`;
    });
  }
  return orden;
}

export const texto = (orden: number) =>
  orden < 0 ? "menor" : orden > 0 ? "mayor" : "iguales";

export type Declaracion = "==" | "<=>" | "<=> default";
export const EXPRESIONES = [
  "a == b",
  "a != b",
  "a < b",
  "a >= b",
  "5 == a",
  "5 < a",
] as const;
export type Expresion = (typeof EXPRESIONES)[number];

export function reescribir(d: Declaracion, e: Expresion): string | undefined {
  const igualdad = d !== "<=>";
  const orden = d !== "==";
  switch (e) {
    case "a == b":
      return igualdad ? "a == b" : undefined;
    case "a != b":
      return igualdad ? "!(a == b)" : undefined;
    case "a < b":
      return orden ? "(a <=> b) < 0" : undefined;
    case "a >= b":
      return orden ? "(a <=> b) >= 0" : undefined;
    case "5 == a":
      return igualdad ? "a == 5" : undefined;
    case "5 < a":
      return orden ? "0 < (a <=> 5)" : undefined;
  }
}

export const filasDe = (d: Declaracion, foco?: Expresion): FilaReescritura[] =>
  EXPRESIONES.map((e) => ({
    escrito: e,
    prueba: reescribir(d, e),
    foco: e === foco,
  }));

export type CapituloComparar =
  | "ordenes"
  | "coherencia"
  | "igualdad"
  | "reescritura"
  | "version"
  | "fraccion"
  | "coleccion"
  | "libre";

const VERSION = [
  "struct Version {",
  "    int mayor;",
  "    int menor;",
  "    int parche;",
  "    auto operator<=>(const Version&) const = default;",
  "};",
  "",
  "bool r = Version{1, 2, 3} < Version{1, 10, 0};",
];

export const enCruz = (a: readonly number[], b: readonly number[]) =>
  Math.sign(a[0]! * b[1]! - b[0]! * a[1]!);

export const ordenar = (v: readonly (readonly [number, number])[]) =>
  [...v].sort(enCruz);

const nombre = (f: readonly number[]) => `${f[0]}/${f[1]}`;

export const COMPARAR: Record<
  Exclude<CapituloComparar, "libre">,
  {
    codigo: readonly string[];
    correr: (g: Grabador<FotoComparar>, e: { foto: FotoComparar }) => void;
  }
> = {
  igualdad: {
    codigo: [
      "bool operator==(const Fraccion&) const = default;",
      "",
      "Fraccion a(2, 4), b(1, 2);",
      "bool r = a == b;",
    ],
    correr(g, e) {
      const a = fraccion(2, 4)!;
      const b = fraccion(1, 2)!;
      e.foto = { a: "Fraccion(2, 4)", b: "Fraccion(1, 2)", casillas: [] };
      g.paso(
        0,
        () => "`= default` le pide al compilador comparar campo a campo.",
      );
      g.pregunta(3, {
        ...pregunta(
          "`Fraccion(2, 4)` se guardó reducida. ¿Da `true` `a == b`?",
          { true: "Sí", false: "No" },
          "El constructor ya dejó las dos como 1/2.",
        ),
        acierto: "Sí: las dos se guardaron como 1/2.",
        respuesta: () => String(lexicografico(["n_", "d_"], a, b).orden === 0),
      });
      const orden = pasosCampos(g, e, 3, ["n_", "d_"], a, b);
      g.paso(3, () => {
        e.foto = { ...e.foto, resultado: `a == b es ${orden === 0}` };
        return "Comparar campos sirve solo porque el invariante deja una única forma de guardar cada valor.";
      });
      g.paso(3, () => {
        e.foto = { a: "F{2, 4}", b: "F{1, 2}", casillas: [] };
        return "Ahora un `struct F` sin constructor: guarda los números tal cual llegan.";
      });
      const sin = pasosCampos(g, e, 3, ["n", "d"], [2, 4], [1, 2]);
      g.paso(3, () => {
        e.foto = { ...e.foto, resultado: `F{2, 4} == F{1, 2} es ${sin === 0}` };
        return "Sin normalizar, la misma línea dice que 2/4 no es igual a 1/2.";
      });
    },
  },
  reescritura: {
    codigo: [
      "struct S {",
      "    bool operator==(const S&) const = default;",
      "};",
    ],
    correr(g, e) {
      const con = (d: Declaracion, x?: Expresion) => {
        e.foto = { casillas: [], filas: filasDe(d, x) };
      };
      const lineas = (d: string) => ["struct S {", `    ${d}`, "};"];
      g.paso(1, () => {
        con("==");
        return "Solo `==`. Con eso sale también `!=`: `a != b` se prueba como `!(a == b)`.";
      });
      g.pregunta(1, {
        ...pregunta(
          "Sin escribir nada más, ¿compila `5 == a`, si `S` tiene un `==` que recibe un número?",
          {
            si: "Sí: se prueba con los lados al revés",
            no: "No: hace falta otra versión",
          },
          "Desde C++20 el compilador también prueba `a == 5`.",
        ),
        acierto: "Sí. Ya no hacen falta dos versiones.",
        respuesta: () => (reescribir("==", "5 == a") ? "si" : "no"),
      });
      g.paso(1, () => {
        con("==", "5 == a");
        return "Las de orden no compilan: nadie dijo cómo ordenar.";
      });
      const mano = lineas("std::strong_ordering operator<=>(const S&) const;");
      g.paso(1, () => {
        con("<=>");
        return "Un `<=>` escrito a mano. Los cuatro de orden salen de él.";
      });
      g.pasos.at(-1)!.codigo = mano;
      g.pregunta(1, {
        ...pregunta(
          "Con ese `<=>` a mano y nada más, ¿compila `a == b`?",
          { no: "No", si: "Sí" },
          "`==` y `!=` salen de `==`, y aquí no hay ninguno.",
        ),
        acierto:
          "No. Saber si son iguales puede ser más barato que ordenar: en una cadena, basta con mirar longitudes.",
        respuesta: () => (reescribir("<=>", "a == b") ? "si" : "no"),
      });
      g.pasos.at(-1)!.codigo = mano;
      g.paso(1, () => {
        con("<=>", "a == b");
        return "Hay que declarar `==` aparte.";
      });
      g.pasos.at(-1)!.codigo = mano;
      g.paso(1, () => {
        con("<=> default");
        return "La excepción: `<=>` con `= default` también declara `==` por defecto.";
      });
      g.pasos.at(-1)!.codigo = lineas(
        "auto operator<=>(const S&) const = default;",
      );
    },
  },
  version: {
    codigo: VERSION,
    correr(g, e) {
      e.foto = { a: "{1, 2, 3}", b: "{1, 10, 0}", casillas: [] };
      g.paso(
        7,
        () =>
          "Dos versiones. El compilador las recorre en el orden en que declaraste los campos.",
      );
      g.pregunta(7, {
        ...pregunta(
          "¿Qué campo decide esta comparación?",
          { mayor: "`mayor`", menor: "`menor`", parche: "`parche`" },
          "Se detiene en el primer campo que difiere.",
        ),
        acierto: "`menor`: `mayor` empata, y `parche` nunca se mira.",
        respuesta: () =>
          ["mayor", "menor", "parche"][
            lexicografico(["mayor", "menor", "parche"], [1, 2, 3], [1, 10, 0])
              .decide
          ]!,
      });
      const orden = pasosCampos(
        g,
        e,
        4,
        ["mayor", "menor", "parche"],
        [1, 2, 3],
        [1, 10, 0],
      );
      g.paso(7, () => {
        e.foto = { ...e.foto, resultado: `{1, 2, 3} es ${texto(orden)}` };
        return "Como en un diccionario: orden **lexicográfico**. El orden de declaración es parte del significado.";
      });
    },
  },
  fraccion: {
    codigo: [
      "std::strong_ordering operator<=>(const Fraccion& o) const {",
      "    return n_ * o.d_ <=> o.n_ * d_;",
      "}",
    ],
    correr(g, e) {
      const a = [1, 2];
      const b = [1, 3];
      e.foto = { a: "1/2", b: "1/3", casillas: [] };
      g.paso(
        [],
        () =>
          "¿Y si `Fraccion` usara el `<=>` por defecto? Miremos 1/2 frente a 1/3.",
      );
      g.pasos.at(-1)!.codigo = [
        "auto operator<=>(const Fraccion&) const = default;",
      ];
      const mal = pasosCampos(g, e, 0, ["n_", "d_"], a, b);
      g.pasos
        .slice(-2)
        .forEach(
          (p) =>
            (p.codigo = ["auto operator<=>(const Fraccion&) const = default;"]),
        );
      g.pregunta([], {
        ...pregunta(
          "Campo a campo, 1/2 sale menor que 1/3. ¿Es cierto?",
          { no: "No: 1/2 es mayor", si: "Sí" },
          "Medio es más que un tercio.",
        ),
        acierto: `Es falso. Compila, corre y ordena mal: da ${texto(mal)}.`,
        respuesta: () => (enCruz(a, b) > 0 ? "no" : "si"),
      });
      g.paso(1, () => {
        e.foto = { ...e.foto, casillas: [] };
        return "Multiplicando en cruz, a/b < c/d equivale a a·d < c·b, y sirve porque los denominadores son positivos: lo garantiza el invariante.";
      });
      const orden = enCruz(a, b);
      g.paso(1, () => {
        e.foto = {
          ...e.foto,
          casillas: [
            { nombre: "en cruz", a: 1 * 3, b: 1 * 2, marca: "decide" },
          ],
          resultado: `1/2 es ${texto(orden)}`,
        };
        return "1·3 frente a 1·2: 3 es mayor que 2. Ahora sí.";
      });
    },
  },
  ordenes: {
    codigo: [
      "1 <=> 2;                   // std::strong_ordering",
      'Nombre{"Ana"} <=> Nombre{"ana"};   // std::weak_ordering',
      "x <=> y;                   // std::partial_ordering",
    ],
    correr(g, e) {
      const x = 1;
      const y = Number.NaN;
      const columnas = ["Expresión", "Resultado"] as const;
      const fila = (escrito: string, prueba: string): FilaReescritura => ({
        escrito,
        prueba,
      });
      const uno = fila("1 <=> 2", "strong_ordering::less");
      const dos = fila(
        'Nombre{"Ana"} <=> Nombre{"ana"}',
        "weak_ordering::equivalent",
      );
      g.paso(0, () => {
        e.foto = { casillas: [], columnas, filas: [uno] };
        return "`<=>` no devuelve un `int`: devuelve uno de tres tipos de `<compare>`, según lo que signifique «iguales». Con `std::strong_ordering`, los iguales son indistinguibles: enteros, fracciones reducidas.";
      });
      g.paso(1, () => {
        e.foto = { casillas: [], columnas, filas: [uno, dos] };
        return "Con `std::weak_ordering`, son equivalentes pero distinguibles: nombres sin mayúsculas, como `Ana` y `ana`.";
      });
      const filas = [
        uno,
        dos,
        fila("x < y", String(x < y)),
        fila("x > y", String(x > y)),
        fila("x == y", String(x === y)),
      ];
      g.pregunta(2, {
        ...pregunta(
          "`x` es 1.0 e `y` es NaN, el valor de «no es un número» de los `double`. ¿Cuál de `<`, `>` y `==` es cierta?",
          { ninguna: "Ninguna", igual: "`==`", menor: "`<`" },
          "NaN no se puede comparar con nada.",
        ),
        acierto:
          "Ninguna: las tres valen `false`. Es el motivo de `std::partial_ordering`.",
        respuesta: () => (x < y ? "menor" : x === y ? "igual" : "ninguna"),
      });
      g.paso(2, () => {
        e.foto = {
          casillas: [],
          columnas,
          filas: [...filas, fila("x <=> y", "partial_ordering::unordered")],
        };
        return "`x <=> y` da `std::partial_ordering::unordered`. Por eso un tipo con un campo `double` no conviene sin cuidado como clave.";
      });
    },
  },
  coherencia: {
    codigo: [
      "long long hash(Fraccion f) { return 31 * f.n_ + f.d_; }",
      "",
      "// sin normalizar",
      "Fraccion a(1, 2);  Fraccion b(2, 4);",
    ],
    correr(g, e) {
      const a = [1, 2];
      const b = [2, 4];
      const hash = (f: readonly number[]) => 31 * f[0]! + f[1]!;
      const fila = (nombre: string, p: number, q: number, marca: Marca) => ({
        nombre,
        a: p,
        b: q,
        marca,
      });
      g.paso(3, () => {
        e.foto = {
          a: "1/2",
          b: "2/4",
          casillas: [fila("en cruz", 1 * 4, 2 * 2, "empata")],
          resultado: "a == b",
        };
        return "Si `a == b`, ninguno debe ir antes que el otro, y en una tabla hash deben dar el mismo hash: la regla de Estructuras de datos. Imagina una `Fraccion` que no normaliza.";
      });
      g.pregunta(0, {
        ...pregunta(
          "Son iguales, y sus campos no. ¿La tabla encuentra 2/4 si guardaste 1/2?",
          { no: "No: dan hashes distintos", si: "Sí: son iguales" },
          "`hash` solo mira los campos.",
        ),
        acierto: "No. Son iguales, y la tabla las busca en cubetas distintas.",
        respuesta: () => (hash(a) === hash(b) ? "si" : "no"),
      });
      g.paso(0, () => {
        e.foto = {
          ...e.foto,
          casillas: [
            ...e.foto.casillas,
            fila("hash", hash(a), hash(b), "decide"),
          ],
          resultado: "a == b, con hashes distintos",
        };
        return `${hash(a)} y ${hash(b)}. La regla está rota.`;
      });
      const c = fraccion(a[0]!, a[1]!)!;
      const d = fraccion(b[0]!, b[1]!)!;
      g.paso(0, () => {
        e.foto = {
          a: nombre(c),
          b: nombre(d),
          casillas: [fila("hash", hash(c), hash(d), "empata")],
          resultado: "a == b, con el mismo hash",
        };
        return "Con el invariante es gratis: el constructor deja 2/4 como 1/2, y basta combinar el hash de `n_` y `d_`.";
      });
    },
  },
  coleccion: {
    codigo: [
      "std::vector<Fraccion> v{Fraccion(1, 2), Fraccion(1, 3),",
      "                        Fraccion(3, 4), Fraccion(-1, 5)};",
      "std::sort(v.begin(), v.end());",
      "",
      "std::set<Fraccion> s{Fraccion(1, 2), Fraccion(2, 4),",
      "                     Fraccion(1, 3)};",
    ],
    correr(g, e) {
      const v = [
        [1, 2],
        [1, 3],
        [3, 4],
        [-1, 5],
      ] as const;
      g.paso([0, 1], () => {
        e.foto = { casillas: [], lista: v.map(nombre) };
        return "Cuatro fracciones. `std::sort` solo pide `<`, y `<` sale de tu `<=>`.";
      });
      g.paso(2, () => {
        e.foto = { casillas: [], lista: ordenar(v).map(nombre) };
        return "Ordenadas por su valor. No escribiste ni una línea más.";
      });
      const set = [fraccion(1, 2)!, fraccion(2, 4)!, fraccion(1, 3)!];
      g.pregunta([4, 5], {
        ...pregunta(
          "`std::set` guarda sin repetir. ¿Cuántos elementos tendrá `s`?",
          { "2": "2", "3": "3" },
          "El constructor deja 2/4 como 1/2.",
        ),
        acierto:
          "2: `Fraccion(2, 4)` ya era 1/2. Es la recompensa del invariante.",
        respuesta: () => String(new Set(set.map(nombre)).size),
      });
      g.paso([4, 5], () => {
        e.foto = {
          casillas: [],
          lista: ordenar([
            ...new Map(set.map((f) => [nombre(f), f])).values(),
          ]).map(nombre),
        };
        return "`std::set` usa `<` para saber dónde va cada elemento y si ya está.";
      });
    },
  },
};

export function pasosComparar(capitulo: Exclude<CapituloComparar, "libre">) {
  const e: { foto: FotoComparar } = { foto: { casillas: [] } };
  const g = new Grabador(() => e.foto);
  COMPARAR[capitulo].correr(g, e);
  return g.pasos;
}

export function compararLibre(
  orden: readonly (keyof CamposVersion)[],
  a: CamposVersion,
  b: CamposVersion,
) {
  const e: { foto: FotoComparar } = {
    foto: {
      a: orden.map((c) => a[c]).join("."),
      b: orden.map((c) => b[c]).join("."),
      casillas: [],
    },
  };
  const g = new Grabador(() => e.foto);
  const va = orden.map((c) => a[c]);
  const vb = orden.map((c) => b[c]);
  const r = pasosCampos(g, e, orden.length, orden, va, vb);
  g.paso(orden.length, () => {
    e.foto = { ...e.foto, resultado: `a es ${texto(r)}` };
    return `Resultado: a es ${texto(r)}.`;
  });
  return {
    pasos: g.pasos,
    orden: r,
    decide: lexicografico(orden, va, vb).decide,
  };
}
export interface CamposVersion {
  mayor: number;
  menor: number;
  parche: number;
}
