import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { MemoriaRecursos } from "./cpp-recursos";
import {
  Grabador,
  type Fallo,
  type FotoMemoria,
  type PasoTraza,
} from "./cpp-traza";

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

const LIMITE = 1000;
const INICIAL = { movimientos: [100], saldo: 100 };

export interface Receta {
  auditaAntes: boolean;
  sobreCopia: boolean;
}

export const SIN: Receta = { auditaAntes: false, sobreCopia: false };
export const BASICA: Receta = { auditaAntes: true, sobreCopia: false };
export const FUERTE: Receta = { auditaAntes: true, sobreCopia: true };

export type Garantia = "sin" | "basica" | "fuerte" | "ninguna-falla";

export const codigoReceta = (r: Receta) => {
  const destino = r.sobreCopia ? "nueva" : "c";
  const guardar = `        ${destino}.movimientos.push_back(m);`;
  const auditar = "        auditar(m);";
  return [
    "void aplicar(Cuenta& c, const std::vector<int>& lote) {",
    r.sobreCopia ? "    Cuenta nueva = c;" : "",
    "    for (int m : lote) {",
    ...(r.auditaAntes ? [auditar, guardar] : [guardar, auditar]),
    `        ${destino}.saldo += m;`,
    "    }",
    r.sobreCopia ? "    std::swap(c, nueva);" : "",
    "}",
  ];
};

const suma = (l: readonly number[]) => l.reduce((a, b) => a + b, 0);

export function aplicar(
  r: Receta,
  lote: readonly number[],
  g?: Grabador<FotoCeldas>,
  c = new Cinta(),
) {
  const cuenta = {
    movimientos: [...INICIAL.movimientos],
    saldo: INICIAL.saldo,
  };
  let trabajo = r.sobreCopia
    ? { movimientos: [...cuenta.movimientos], saldo: cuenta.saldo }
    : cuenta;
  const pintar = () => {
    c.tira("c", "c.movimientos", cuenta.movimientos, false);
    c.cuenta("c.saldo", cuenta.saldo);
    if (r.sobreCopia && trabajo !== cuenta) {
      c.tira("nueva", "nueva.movimientos", trabajo.movimientos, false);
      c.cuenta("nueva.saldo", trabajo.saldo);
    } else c.quitarTira("nueva");
    c.cuenta(
      "¿saldo es la suma?",
      cuenta.saldo === suma(cuenta.movimientos) ? "sí" : "no",
    );
  };
  const paso = (linea: number, accion: () => void, texto: string) => {
    accion();
    pintar();
    g?.paso(linea, () => {}, texto);
  };
  const lineas = r.auditaAntes
    ? { auditar: 3, guardar: 4 }
    : { guardar: 3, auditar: 4 };
  paso(
    r.sobreCopia ? 1 : 0,
    () => {},
    r.sobreCopia
      ? "La copia puede lanzar, y `c` no se tocó. Todo lo que falle ocurrirá sobre datos que nadie ve."
      : "`c` empieza con un movimiento de 100 y saldo 100.",
  );
  let lanzo = false;
  for (const m of lote) {
    const guardar = () =>
      paso(lineas.guardar, () => trabajo.movimientos.push(m), `Guarda ${m}.`);
    if (!r.auditaAntes) guardar();
    if (m > LIMITE) {
      lanzo = true;
      paso(
        lineas.auditar,
        () => {},
        `\`auditar(${m})\` lanza. Las líneas que faltan no corren.`,
      );
      break;
    }
    paso(lineas.auditar, () => {}, `\`auditar(${m})\` no se queja.`);
    if (r.auditaAntes) guardar();
    paso(
      5,
      () => {
        trabajo.saldo += m;
      },
      `El saldo suma ${m}.`,
    );
  }
  if (r.sobreCopia && !lanzo)
    paso(
      7,
      () => {
        cuenta.movimientos = trabajo.movimientos;
        cuenta.saldo = trabajo.saldo;
        trabajo = cuenta;
      },
      "`swap` no lanza: publica el resultado de una vez.",
    );
  if (r.sobreCopia && lanzo)
    paso(
      2,
      () => {
        trabajo = cuenta;
      },
      "`nueva` se destruye al desenrollar. `c` sigue como estaba.",
    );
  const cambio =
    cuenta.saldo !== INICIAL.saldo ||
    cuenta.movimientos.length !== INICIAL.movimientos.length;
  const garantia: Garantia = !lanzo
    ? "ninguna-falla"
    : cuenta.saldo !== suma(cuenta.movimientos)
      ? "sin"
      : cambio
        ? "basica"
        : "fuerte";
  return { cuenta, lanzo, garantia };
}

const RESULTADO: Record<Garantia, string> = {
  sin: "**Sin garantía**: el invariante se rompió. No hay fugas, y el dato es falso.",
  basica: "**Básica**: la cuenta es válida, pero el lote quedó a medias.",
  fuerte: "**Fuerte**: la cuenta quedó como antes de la llamada.",
  "ninguna-falla":
    "El lote pasó entero: esta corrida no dice nada de la garantía.",
};

const INVARIANTE: Fallo = {
  id: "invariante",
  titulo: "El saldo ya no es la suma de los movimientos",
  norma: "invariante de Cuenta",
};

function correrReceta(r: Receta, lote: readonly number[], preguntar: boolean) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const previsto = aplicar(r, lote).garantia;
  const desde = aplicar(r, lote, g, c);
  const k = g.pasos.length - 1;
  if (preguntar) {
    g.pregunta(k, {
      pregunta: "La excepción sale de `aplicar`. ¿Qué garantía dio?",
      opciones: opciones([
        ["sin", "Sin garantía: el invariante se rompió"],
        ["basica", "Básica: válida, y quizá a medias"],
        ["fuerte", "Fuerte: como antes de la llamada"],
      ]),
      pista: "Mira si el saldo es la suma, y si `c` cambió.",
      acierto: RESULTADO[previsto],
      respuesta: () => previsto,
    });
  }
  g.paso(
    k,
    () => {
      if (desde.garantia === "sin") c.fallo = INVARIANTE;
    },
    RESULTADO[desde.garantia],
  );
  return {
    pasos: g.pasos.map((p) => ({ ...p, codigo: codigoReceta(r) })),
    garantia: desde.garantia,
  };
}

export const LOTE = [10, 5000, 20];

export const CAPITULOS_GARANTIA = {
  sin: () => correrReceta(SIN, LOTE, true).pasos,
  basica: () => correrReceta(BASICA, LOTE, true).pasos,
  fuerte: () => correrReceta(FUERTE, LOTE, true).pasos,
  costo: pasosCopiar,
};
export type CapituloGarantia = keyof typeof CAPITULOS_GARANTIA;

export const LOTES: readonly { id: string; lote: readonly number[] }[] = [
  { id: "falla", lote: LOTE },
  { id: "pasa", lote: [10, 20] },
];

export function probarReceta(r: Receta, lote: readonly number[]) {
  const { pasos, garantia } = correrReceta(r, lote, false);
  return { pasos, logros: [garantia] };
}

export type PasoMemoria = PasoTraza<FotoMemoria>;

class Maquina extends MemoriaRecursos {
  caerEn(f: Fallo) {
    this.falloActual = f;
  }
}

const TERMINA: Fallo = {
  id: "terminate",
  titulo: "std::terminate: uncaught exception of type std::runtime_error",
  norma: "[except.terminate]",
};

function escenario() {
  const m = new Maquina();
  const g = new Grabador<FotoMemoria>(() => m.foto());
  return { m, g };
}
const con = (p: PasoMemoria[], codigo: readonly string[]) =>
  p.map((x) => ({ ...x, codigo }));

export const WHAT = { referencia: "disco lleno", valor: "std::exception" };

function pasosCaptura() {
  const { m, g } = escenario();
  g.paso(
    1,
    () => {
      m.reservar("error", "runtime_error", 16, "la excepción");
      m.construir("error", "disco lleno");
      m.entrar("guardar");
    },
    "`throw` lanza un objeto por valor. Vive aparte de la pila, y sobrevive al desenrollado.",
  );
  g.paso(
    2,
    () => {
      m.excepcion = { tipo: "runtime_error", marco: m.foto().pila.at(-1)!.id };
      m.salir();
      m.excepcion = undefined;
    },
    "La pila se desenrolla hasta un `catch` que acepte el tipo.",
  );
  g.pregunta(3, {
    pregunta:
      "El `catch` recibe `const std::exception&`. `what()` es virtual. ¿Qué imprime?",
    opciones: opciones([
      [WHAT.referencia, "`disco lleno`"],
      [WHAT.valor, "`std::exception`"],
    ]),
    pista:
      "Lo viste en polimorfismo: por una referencia decide el objeto real.",
    acierto:
      "Es despacho dinámico: `what()` pasa por la tabla virtual de `runtime_error`.",
    respuesta: () => WHAT.referencia,
  });
  g.paso(
    3,
    () => {
      m.puntero("e", "const exception&", "*error");
      m.poner("e", "otro nombre");
      m.imprimir(`ref: ${WHAT.referencia}`);
    },
    "Es despacho dinámico: `what()` pasa por la tabla virtual de `runtime_error`.",
  );
  g.pregunta(5, {
    pregunta: "`catch (std::exception e)`, por valor. ¿Qué imprime?",
    opciones: opciones([
      [WHAT.referencia, "`disco lleno`"],
      [WHAT.valor, "`std::exception`"],
    ]),
    pista: "Copiar a una variable de la base es rebanar.",
    acierto:
      "Es el rebanado: la copia es una `std::exception`, y el mensaje se perdió.",
    respuesta: () => WHAT.valor,
  });
  g.paso(
    5,
    () => {
      m.local("copia", "exception", "sin mensaje");
      m.imprimir(`valor: ${WHAT.valor}`);
    },
    "Es el rebanado. Por eso se lanza por valor y se captura por referencia constante.",
  );
  return con(g.pasos, [
    "try {",
    '    throw std::runtime_error("disco lleno");',
    "}",
    "catch (const std::exception& e) { registrar(e.what()); }",
    "",
    "catch (std::exception e) { registrar(e.what()); }   // mal",
  ]);
}

function pasosNoexcept() {
  const { m, g } = escenario();
  g.paso(4, () => m.entrar("f"), "`f` promete que no lanza.");
  g.pregunta(0, {
    pregunta:
      "`f` lanza, y `main` tiene un `catch` que la aceptaría. ¿Qué imprime?",
    opciones: opciones([
      ["capturada", "`capturada`"],
      ["nada", "Nada: el programa termina"],
    ]),
    pista: "La excepción no puede salir de una función `noexcept`.",
    acierto:
      "`noexcept` no es una comprobación: es una promesa que se cumple a la fuerza.",
    respuesta: () => "nada",
  });
  g.paso(
    0,
    () => {
      m.excepcion = { tipo: "runtime_error", marco: m.foto().pila.at(-1)!.id };
      m.caerEn(TERMINA);
    },
    "`noexcept` no es una comprobación: es una promesa que se cumple a la fuerza. El `catch` no llega a verla. Clang avisa solo porque el `throw` está a la vista.",
  );
  return con(g.pasos, [
    'void f() noexcept { throw std::runtime_error("x"); }',
    "",
    "int main() {",
    "    try {",
    "        f();",
    "    } catch (const std::exception&) {",
    '        std::println("capturada");',
    "    }",
    "}",
  ]);
}

function pasosRelanzar() {
  const { m, g } = escenario();
  const tipo = "runtime_error";
  g.paso(
    2,
    () => {
      m.entrar("procesar");
      m.excepcion = { tipo, marco: m.foto().pila.at(-1)!.id };
    },
    "`aplicar` lanza dentro de `procesar`.",
  );
  g.paso(4, () => {
    m.excepcion = undefined;
    m.imprimir("registra lote malo");
    return "Este `catch` no la arregla: solo deja constancia.";
  });
  g.pregunta(5, {
    pregunta: "`throw;`, sin nada detrás. ¿Qué lanza?",
    opciones: opciones([
      ["misma", "La misma excepción"],
      ["nueva", "Una vacía"],
    ]),
    pista: "Estás dentro de un `catch`.",
    acierto: "La misma: `throw;` la relanza.",
    respuesta: () =>
      m.foto().salida.at(-1) === "informa lote malo" ? "misma" : "nueva",
  });
  g.paso(5, () => {
    m.excepcion = { tipo, marco: m.foto().pila.at(-1)!.id };
    m.salir();
    m.excepcion = undefined;
    m.imprimir("informa lote malo");
    return "`main` sí puede hacer algo: informar al usuario. Lee el mismo mensaje.";
  });
  return con(g.pasos, [
    "void procesar() {",
    "    try {",
    "        aplicar();",
    "    } catch (const std::exception& e) {",
    '        std::println("registra {}", e.what());',
    "        throw;",
    "    }",
    "}",
  ]);
}

export const CAPITULOS_LANZAR = {
  relanzar: pasosRelanzar,
  captura: pasosCaptura,
  noexcept: pasosNoexcept,
};
export type CapituloLanzar = keyof typeof CAPITULOS_LANZAR;

export type Razon = "vacio" | "no_numero" | "negativo";
export type Resultado = { ok: true; v: number } | { ok: false; e: Razon };

const bien = (v: number): Resultado => ({ ok: true, v });
const mal = (e: Razon): Resultado => ({ ok: false, e });

export function desdeTexto(t: string) {
  let k = t.startsWith("-") ? 1 : 0;
  const inicio = k;
  while (k < t.length && t[k]! >= "0" && t[k]! <= "9") k += 1;
  return {
    fin: k === inicio ? 0 : k,
    leido: k === inicio ? undefined : Number(t.slice(0, k)),
  };
}

export function entero(t: string): Resultado {
  if (t === "") return mal("vacio");
  const { fin, leido } = desdeTexto(t);
  return leido === undefined || fin !== t.length
    ? mal("no_numero")
    : bien(leido);
}
export const positivo = (n: number): Resultado =>
  n < 0 ? mal("negativo") : bien(n);
export const doble = (n: number) => n * 2;

export type Eslabon = "positivo" | "doble" | "recuperar";

const TEXTO_ESLABON: Record<Eslabon, string> = {
  positivo: ".and_then(positivo)",
  doble: ".transform(doble)",
  recuperar: ".or_else(cero)",
};

function eslabon(r: Resultado, e: Eslabon): { r: Resultado; corrio: boolean } {
  if (e === "positivo")
    return r.ok ? { r: positivo(r.v), corrio: true } : { r, corrio: false };
  if (e === "doble")
    return r.ok ? { r: bien(doble(r.v)), corrio: true } : { r, corrio: false };
  return r.ok ? { r, corrio: false } : { r: bien(0), corrio: true };
}

export function cadena(texto: string, eslabones: readonly Eslabon[]) {
  return eslabones.reduce((r, e) => eslabon(r, e).r, entero(texto));
}

export const verResultado = (r: Resultado) =>
  r.ok ? String(r.v) : `error ${r.e}`;

function correrCadena(
  g: Grabador<FotoCeldas>,
  c: Cinta,
  texto: string,
  eslabones: readonly Eslabon[],
  q?: {
    en: number;
    pregunta: string;
    opciones: readonly (readonly [string, string])[];
    pista: string;
    acierto: string;
    respuesta: string;
  },
) {
  const nombres = ["entero", ...eslabones];
  const valor: string[] = nombres.map(() => "");
  const error: string[] = nombres.map(() => "");
  const pintar = (k: number, corrio: boolean) => {
    c.tira(
      "valor",
      "riel del valor",
      valor.map((v) => v || "·"),
      false,
    );
    c.tira(
      "error",
      "riel del error",
      error.map((v) => v || "·"),
      false,
    );
    c.marca("valor", nombres[k]!, k);
    const r = valor[k] ? "valor" : "error";
    if (corrio) c.enfocar(r, k);
    else c.pintar(r, { [k]: "fuera" });
  };
  let r = entero(texto);
  const linea = (k: number) => k;
  const texto0 = `\`entero("${texto}")\` ${r.ok ? `da ${r.v}` : `falla: ${r.e}`}.`;
  g.paso(
    0,
    () => {
      if (r.ok) valor[0] = String(r.v);
      else error[0] = r.e;
      pintar(0, true);
    },
    texto0,
  );
  eslabones.forEach((e, i) => {
    const k = i + 1;
    if (q?.en === k)
      g.pregunta(linea(k), {
        pregunta: q.pregunta,
        opciones: opciones(q.opciones),
        pista: q.pista,
        acierto: q.acierto,
        respuesta: () => q.respuesta,
      });
    const s = eslabon(r, e);
    const antes = r;
    r = s.r;
    g.paso(
      linea(k),
      () => {
        if (r.ok) valor[k] = String(r.v);
        else error[k] = r.e;
        pintar(k, s.corrio);
      },
      !s.corrio
        ? `\`${e}\` no corre: ${antes.ok ? "hay valor, y `or_else` solo mira el error" : "el error pasa de largo, con su razón"}.`
        : r.ok
          ? `\`${e}\` da ${r.v}.`
          : `\`${e}\` falla: el valor cambia de riel.`,
    );
  });
  return r;
}

const codigoCadena = (texto: string, l: readonly Eslabon[]) => [
  `auto r = entero("${texto}")`,
  ...l.map((e) => `    ${TEXTO_ESLABON[e]}`),
];

function celdas() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  return { c, g };
}

const CADENA: readonly Eslabon[] = ["positivo", "doble"];

function pasosCadena() {
  const salida: PasoCeldas[] = [];
  const casos = [
    { texto: "12" },
    {
      texto: "-3",
      q: {
        en: 2,
        pregunta: "`positivo` falló. ¿Corre `doble`?",
        opciones: [
          ["no", "No: el error pasa de largo"],
          ["si", "Sí: recibe el -3"],
        ],
        pista: "`transform` solo aplica su función si hay valor.",
        acierto: "El primer error salta directamente al final, con su razón.",
        respuesta: "no",
      },
    },
    { texto: "x7" },
  ] as const;
  for (const k of casos) {
    const { c, g } = celdas();
    correrCadena(g, c, k.texto, CADENA, "q" in k ? k.q : undefined);
    salida.push(
      ...g.pasos.map((p) => ({ ...p, codigo: codigoCadena(k.texto, CADENA) })),
    );
  }
  return salida;
}

function pasosOrdenCadena() {
  const l: Eslabon[] = ["doble", "positivo"];
  const { c, g } = celdas();
  correrCadena(g, c, "-3", l, {
    en: 1,
    pregunta: 'Con `"-3"`, y `doble` antes que `positivo`. ¿Corre `doble`?',
    opciones: [
      ["si", "Sí, y da -6"],
      ["no", "No"],
    ],
    pista: "`entero` tiene valor: -3 es un número.",
    acierto: "El orden de la cadena es el orden en que corren los pasos.",
    respuesta: "si",
  });
  return g.pasos.map((p) => ({ ...p, codigo: codigoCadena("-3", l) }));
}

function pasosRecuperar() {
  const l: Eslabon[] = ["recuperar", "doble"];
  const { c, g } = celdas();
  correrCadena(g, c, "x7", l, {
    en: 2,
    pregunta: "`or_else` convirtió el error en 0. ¿Corre `doble`?",
    opciones: [
      ["si", "Sí: ahora hay valor"],
      ["no", "No: ya hubo un error"],
    ],
    pista: "Lo que sigue en la cadena ve lo que dejó `or_else`.",
    acierto: "Un texto malo pasa a valer 0, a propósito y por escrito.",
    respuesta: "si",
  });
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      'auto r = entero("x7")',
      "    .or_else([](Fallo) -> std::expected<int, Fallo> { return 0; })",
      "    .transform(doble);",
    ],
  }));
}

const OPCIONAL_UB: Fallo = {
  id: "opcional-vacio",
  titulo: "Lees un optional vacío con *",
  norma: "[optional.observe]",
};

function pasosLeer() {
  const { c, g } = celdas();
  c.tira("s", "s", ["vacío"], false);
  c.pintar("s", "fuera");
  g.paso(
    0,
    () => {},
    "`std::nullopt` es el valor «nada». La búsqueda no encontró la cuenta.",
  );
  g.pregunta(1, {
    pregunta: "`*s` con `s` vacío. ¿Qué pasa?",
    opciones: opciones([
      ["lanza", "Lanza una excepción"],
      ["ub", "Comportamiento indefinido"],
      ["cero", "Da 0"],
    ]),
    pista: "El `*` es tan rápido como leer el campo: no comprueba nada.",
    acierto: "Por eso `*` va siempre detrás de un `if`.",
    respuesta: () => "ub",
  });
  g.paso(
    1,
    () => {
      c.fallo = OPCIONAL_UB;
    },
    "Por eso `*` va siempre detrás de un `if`.",
  );
  g.paso(
    2,
    () => {
      c.fallo = undefined;
      c.salida.push("lanza bad_optional_access");
    },
    "`s.value()` comprueba, y lanza `std::bad_optional_access`.",
  );
  g.paso(
    3,
    () => {
      c.salida.push("7");
    },
    "`s.value_or(7)` devuelve el valor por defecto.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      'std::optional<int> s = saldo_de(m, "luz");',
      "*s;",
      "s.value();",
      "s.value_or(7);",
    ],
  }));
}

function pasosMonto() {
  const { c, g } = celdas();
  const t = "12x";
  const { fin } = desdeTexto(t);
  c.tira("t", "texto", [...t], true);
  c.marca("t", "p", 0);
  g.paso(
    0,
    () => {},
    "`std::from_chars` convierte texto a número sin lanzar, y devuelve dónde se detuvo.",
  );
  for (let k = 1; k <= fin; k++)
    g.paso(
      1,
      () => {
        c.marca("t", "p", k);
        c.enfocar("t", k - 1);
      },
      `\`${t[k - 1]}\` es un dígito.`,
    );
  g.paso(
    2,
    () => {
      c.marca("t", "fin", t.length);
      c.enfocar("t", fin);
    },
    "`x` no lo es: `p` se detiene aquí. No hubo error de lectura: leyó 12.",
  );
  g.pregunta(3, {
    pregunta: "`ec` no marca error, y `p != fin`. ¿Qué devuelve `leer_monto`?",
    opciones: opciones([
      ["12", "12"],
      ["no_numero", "`unexpected(Fallo::no_numero)`"],
    ]),
    pista: "Comparar `p` con `fin` es lo que rechaza `12x`.",
    acierto:
      "`std::unexpected(x)` envuelve el error, para que no se confunda con un valor.",
    respuesta: () => {
      const r = entero(t);
      return r.ok ? "12" : r.e;
    },
  });
  g.paso(
    3,
    () => {
      c.cuenta("r.error()", "no_numero");
    },
    "`std::unexpected(x)` envuelve el error, para que no se confunda con un valor.",
  );
  g.paso(
    4,
    () => {
      c.salida.push("0");
    },
    "`.value_or(0)` compila y borra la razón: `12x` entra en la contabilidad como un 0. Es el valor mágico de C otra vez.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "auto [p, ec] = std::from_chars(texto.data(), fin, n);",
      "// avanza mientras haya dígitos",
      "// se detiene en el primero que no lo es",
      "if (ec != std::errc{} || p != fin) return std::unexpected(Fallo::no_numero);",
      'int m = leer_monto("12x").value_or(0);   // mal',
    ],
  }));
}

export const COSTO = { excepcion: 3554, expected: 0.7 };

function pasosCosto() {
  const { c, g } = celdas();
  g.paso(
    0,
    () => {
      c.barras.push({
        nombre: "expected, por llamada",
        valor: COSTO.expected,
        texto: `${COSTO.expected} ns`,
      });
    },
    "Devolver el error por valor cuesta menos de un nanosegundo por llamada.",
  );
  g.pregunta(1, {
    pregunta: "Lanzar y capturar, por excepción lanzada. ¿Cuánto?",
    opciones: opciones([
      ["parecido", "Unos pocos nanosegundos"],
      ["miles", "Miles de nanosegundos"],
    ]),
    pista: "Hay que consultar tablas y recorrer la pila.",
    acierto:
      "Más de mil veces. Es un programa de juguete: importa el orden de magnitud.",
    respuesta: () =>
      COSTO.excepcion / COSTO.expected > 1000 ? "miles" : "parecido",
  });
  g.paso(
    1,
    () => {
      c.barras.push({
        nombre: "excepción, por cada lanzada",
        valor: COSTO.excepcion,
        texto: `${COSTO.excepcion} ns`,
      });
    },
    "Más de mil veces. Es un programa de juguete, en esta máquina con `-O1`: importa el orden de magnitud.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "auto r = devuelve(i);",
      "try { lanza(i); } catch (const std::exception&) { }",
    ],
  }));
}

export const COPIAR_US = { directo: 0.041, copia: 303.625 };

function pasosCopiar() {
  const { c, g } = celdas();
  g.paso(
    0,
    () => {
      c.cuenta("movimientos en la cuenta", "1.000.000");
      c.cuenta("movimientos en el lote", 3);
      c.barras.push({
        nombre: "directo sobre la cuenta",
        valor: COPIAR_US.directo,
        texto: `${COPIAR_US.directo} µs`,
      });
    },
    "Tres movimientos sobre la cuenta, sin copia: casi nada, y sin garantía fuerte.",
  );
  g.pregunta(1, {
    pregunta: "La fuerte copia antes el millón. ¿Cuánto cuesta?",
    opciones: opciones([
      ["parecido", "Parecido: el lote es el mismo"],
      ["miles", "Miles de veces más"],
    ]),
    pista: "Hay que escribir un millón de elementos, aunque cambien tres.",
    acierto: "Miles de veces más: el costo de la garantía es la copia.",
    respuesta: () =>
      COPIAR_US.copia / COPIAR_US.directo > 1000 ? "miles" : "parecido",
  });
  g.paso(
    1,
    () => {
      c.barras.push({
        nombre: "sobre una copia",
        valor: COPIAR_US.copia,
        texto: `${COPIAR_US.copia} µs`,
      });
    },
    "Microsegundos en esta máquina, con `-O2`. Importa el orden de magnitud. El reloj avanza de 0,04 en 0,04 µs: la primera barra solo dice que tardó eso o menos.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: ["for (int m : lote) cuenta.push_back(m);", "auto copia = cuenta;"],
  }));
}

export const magico = (t: string) => {
  const r = entero(t);
  return r.ok ? r.v : -1;
};

function pasosMagico() {
  const { c, g } = celdas();
  const textos = ["12", "x7", "30"];
  c.tira("t", "textos", textos, false);
  let total = 0;
  g.paso(
    0,
    () => {
      c.cuenta("total", total);
    },
    "`leer` devuelve el número, o `-1` si el texto no es un número. Es un valor mágico: nada obliga a mirarlo.",
  );
  textos.forEach((t, k) => {
    if (t === "x7")
      g.pregunta(1, {
        pregunta: "`x7` no es un número, y nadie mira el `-1`. ¿Qué pasa?",
        opciones: opciones([
          ["suma", "Se suma, como un monto más"],
          ["falla", "El programa falla ahí"],
        ]),
        pista: "`-1` es un `int` como cualquier otro.",
        acierto: "Se suma. Nada avisa, y el total queda mal.",
        respuesta: () => (total === 11 ? "suma" : "falla"),
      });
    g.paso(1, () => {
      total += magico(t);
      c.enfocar("t", k);
      c.cuenta("total", total);
      return `\`leer("${t}")\` da ${magico(t)}.`;
    });
  });
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "int total = 0;",
      "for (const auto& t : textos) total += leer(t);",
    ],
  }));
}

export const leerMonto = (t: string): Resultado => {
  const r = entero(t);
  return r.ok ? positivo(r.v) : r;
};

function pasosRazon() {
  const { c, g } = celdas();
  const textos = ["12", "", "x7", "-3"];
  const ver = (t: string) => {
    const r = leerMonto(t);
    return r.ok ? String(r.v) : r.e;
  };
  c.tira(
    "t",
    "textos",
    textos.map((t) => `"${t}"`),
    false,
  );
  g.paso(
    5,
    () => {
      c.enfocar("t", 0);
      c.cuenta("resultado", ver("12"));
    },
    "`return n` construye el caso bueno. Se lee igual que `optional`.",
  );
  g.paso(
    1,
    () => {
      c.enfocar("t", 1);
      c.cuenta("resultado", ver(""));
    },
    "`std::unexpected(...)` construye el error: aquí, `vacio`.",
  );
  g.paso(
    3,
    () => {
      c.enfocar("t", 2);
      c.cuenta("resultado", ver("x7"));
    },
    "Otra razón, y quien llama la lee con `r.error()`.",
  );
  g.pregunta(4, {
    pregunta: "`-3` es un número. ¿Qué devuelve?",
    opciones: opciones([
      ["negativo", "El error `negativo`"],
      ["-3", "El valor -3"],
    ]),
    pista: "Mira la línea que comprueba `n < 0`.",
    acierto: "El error `negativo`: el tipo cuenta por qué falló.",
    respuesta: () => ver("-3"),
  });
  g.paso(
    4,
    () => {
      c.enfocar("t", 3);
      c.cuenta("resultado", ver("-3"));
    },
    "`*r` con error es indefinido; `r.value()` lanza `std::bad_expected_access`.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "std::expected<int, Fallo> leer_monto(std::string_view texto) {",
      "    if (texto.empty()) return std::unexpected(Fallo::vacio);",
      "    auto [p, ec] = std::from_chars(texto.data(), fin, n);",
      "    if (ec != std::errc{} || p != fin) return std::unexpected(Fallo::no_numero);",
      "    if (n < 0) return std::unexpected(Fallo::negativo);",
      "    return n;",
      "}",
    ],
  }));
}

export const CASOS = [
  {
    caso: "Una búsqueda sin resultado, y no hay razón que dar.",
    usa: "optional",
  },
  {
    caso: "Texto que escribe un usuario: hay que decir qué falló.",
    usa: "expected",
  },
  { caso: "Sin memoria: quien lo arregla está muy arriba.", usa: "excepcion" },
  {
    caso: "Un índice fuera de rango: es un error del programa.",
    usa: "asercion",
  },
] as const;

function pasosElegir() {
  const { c, g } = celdas();
  for (const k of CASOS) {
    g.pregunta([], {
      pregunta: k.caso,
      opciones: opciones([
        ["optional", "`std::optional`"],
        ["expected", "`std::expected`"],
        ["excepcion", "Una excepción"],
        ["asercion", "Una aserción"],
      ]),
      pista:
        "¿Es normal que pase? ¿Hace falta saber por qué? ¿Alguien debe recuperarse?",
      acierto: `Aquí, ${k.usa}.`,
      respuesta: () => k.usa,
    });
    g.paso(
      [],
      () => c.cuenta(k.usa, "elegido"),
      k.usa === "asercion"
        ? "Nadie debe recuperarse de un bug: devolver `expected` ahí solo lo esconde."
        : `Aquí, ${k.usa}.`,
    );
  }
  return g.pasos.map((p) => ({ ...p, codigo: [] }));
}

export const CAPITULOS_RIELES = {
  magico: pasosMagico,
  razon: pasosRazon,
  cadena: pasosCadena,
  "orden-cadena": pasosOrdenCadena,
  recuperar: pasosRecuperar,
  leer: pasosLeer,
  monto: pasosMonto,
  costo: pasosCosto,
  elegir: pasosElegir,
};
export type CapituloRieles = keyof typeof CAPITULOS_RIELES;

export const TEXTOS = ["12", "-3", "x7", "", "12x"];
export const ESLABONES: readonly { id: Eslabon | "ninguno"; texto: string }[] =
  [
    { id: "ninguno", texto: "ninguno" },
    { id: "positivo", texto: "and_then(positivo)" },
    { id: "doble", texto: "transform(doble)" },
    { id: "recuperar", texto: "or_else(cero)" },
  ];

export function probarCadena(texto: string, elegidos: readonly string[]) {
  const l = elegidos.filter((e): e is Eslabon => e !== "ninguno");
  const { c, g } = celdas();
  const r = correrCadena(g, c, texto, l);
  const logros: string[] = [];
  if (r.ok) logros.push("valor");
  if (!r.ok && r.e === "negativo") logros.push("negativo");
  if (!r.ok && r.e === "vacio") logros.push("vacio");
  if (r.ok && !entero(texto).ok) logros.push("recupera");
  return {
    pasos: g.pasos.map((p) => ({ ...p, codigo: codigoCadena(texto, l) })),
    logros,
  };
}
