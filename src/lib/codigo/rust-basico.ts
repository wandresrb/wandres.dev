export type Sustitucion = {
  enteros?: Readonly<Record<string, number>>;
  textos?: Readonly<Record<string, string>>;
};

export type ErrorRust = {
  codigo: string;
  mensaje: string;
  linea: number;
  columna: number;
  largo: number;
  etiqueta?: string | undefined;
  ayuda?: string | undefined;
};

export type Ejecucion =
  | { compila: true; salida: string[]; panico?: string }
  | { compila: false; errores: ErrorRust[] }
  | { compila: null; motivo: string };

type Token = {
  tipo: "nombre" | "entero" | "texto" | "signo";
  texto: string;
  valor?: number | string;
  linea: number;
  columna: number;
};

class NoSoportado extends Error {}

class ErrorSintaxis extends Error {
  constructor(public readonly error: ErrorRust) {
    super(error.mensaje);
  }
}

const SIGNOS = ["+=", "-=", "*=", "/=", "%=", "==", "->", "::"];

function leerTokens(codigo: string, sustituir: Sustitucion): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let linea = 1;
  let inicioLinea = 0;
  const n = codigo.length;
  const avanzar = (hasta: number) => {
    for (; i < hasta; i++)
      if (codigo[i] === "\n") {
        linea++;
        inicioLinea = i + 1;
      }
  };
  while (i < n) {
    const c = codigo[i]!;
    const columna = i - inicioLinea + 1;
    if (/\s/u.test(c)) {
      avanzar(i + 1);
      continue;
    }
    if (c === "/" && codigo[i + 1] === "/") {
      const fin = codigo.indexOf("\n", i);
      avanzar(fin === -1 ? n : fin);
      continue;
    }
    if (c === "/" && codigo[i + 1] === "*") {
      const fin = codigo.indexOf("*/", i + 2);
      avanzar(fin === -1 ? n : fin + 2);
      continue;
    }
    const nombre = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(codigo.slice(i));
    if (nombre) {
      tokens.push({ tipo: "nombre", texto: nombre[0], linea, columna });
      avanzar(i + nombre[0].length);
      continue;
    }
    const numero = /^\d[\d_]*(?:i32|i64|u32|u64|usize)?/.exec(codigo.slice(i));
    if (numero) {
      const limpio = numero[0].replace(/[a-z].*$/u, "").replaceAll("_", "");
      const sustituto = sustituir.enteros?.[limpio];
      tokens.push({
        tipo: "entero",
        texto: numero[0],
        valor: sustituto ?? Number(limpio),
        linea,
        columna,
      });
      avanzar(i + numero[0].length);
      continue;
    }
    if (c === '"') {
      let j = i + 1;
      let valor = "";
      while (j < n && codigo[j] !== '"') {
        if (codigo[j] === "\\") {
          const e = codigo[j + 1];
          valor += e === "n" ? "\n" : e === "t" ? "\t" : (e ?? "");
          j += 2;
        } else valor += codigo[j++];
      }
      if (j >= n)
        throw new ErrorSintaxis({
          codigo: "E0765",
          mensaje: "unterminated double quote string",
          linea,
          columna,
          largo: 1,
        });
      tokens.push({
        tipo: "texto",
        texto: codigo.slice(i, j + 1),
        valor: sustituir.textos?.[valor] ?? valor,
        linea,
        columna,
      });
      avanzar(j + 1);
      continue;
    }
    const doble = codigo.slice(i, i + 2);
    const signo = SIGNOS.includes(doble) ? doble : c;
    tokens.push({ tipo: "signo", texto: signo, linea, columna });
    avanzar(i + signo.length);
  }
  return tokens;
}

type Expr =
  | { tipo: "entero"; valor: number; t: Token }
  | { tipo: "texto"; valor: string; t: Token }
  | { tipo: "nombre"; nombre: string; t: Token }
  | { tipo: "menos"; e: Expr; t: Token }
  | { tipo: "binaria"; op: string; a: Expr; b: Expr; t: Token };

type Argumento =
  | { tipo: "nombre"; nombre: string; linea: number; columna: number }
  | { tipo: "posicion"; e: Expr | undefined; t: Token };

type Instruccion =
  | {
      tipo: "let";
      nombre: Token;
      mut: boolean;
      anotacion?: string | undefined;
      e: Expr;
    }
  | { tipo: "asignar"; nombre: Token; op: string; e: Expr }
  | {
      tipo: "imprimir";
      saltar: boolean;
      partes: (string | Argumento)[];
      t: Token;
    };

function analizar(tokens: Token[]): Instruccion[] {
  let k = 0;
  const ver = (desp = 0) => tokens[k + desp];
  const es = (texto: string, desp = 0) => ver(desp)?.texto === texto;
  const tomar = (texto?: string): Token => {
    const t = tokens[k];
    if (!t || (texto !== undefined && t.texto !== texto)) {
      const ultimo = tokens[tokens.length - 1];
      throw new ErrorSintaxis({
        codigo: "",
        mensaje: t
          ? `expected \`${texto}\`, found \`${t.texto}\``
          : `expected \`${texto}\`, found end of file`,
        linea: t?.linea ?? ultimo?.linea ?? 1,
        columna:
          t?.columna ?? (ultimo ? ultimo.columna + ultimo.texto.length : 1),
        largo: t?.texto.length ?? 1,
      });
    }
    k++;
    return t;
  };

  const cabeza = ["fn", "main", "(", ")", "{"];
  if (!cabeza.every((c, i) => es(c, i))) {
    const conMain = tokens.some(
      (t, i) => t.texto === "main" && tokens[i - 1]?.texto === "fn",
    );
    if (conMain)
      throw new NoSoportado("Esta clase escribe todo dentro de main.");
    throw new ErrorSintaxis({
      codigo: "E0601",
      mensaje: "`main` function not found in crate",
      linea: 1,
      columna: 1,
      largo: 1,
    });
  }
  for (const t of cabeza) tomar(t);

  const primaria = (): Expr => {
    const t = tomar();
    if (t.tipo === "entero")
      return { tipo: "entero", valor: t.valor as number, t };
    if (t.tipo === "texto")
      return { tipo: "texto", valor: t.valor as string, t };
    if (t.tipo === "nombre") return { tipo: "nombre", nombre: t.texto, t };
    if (t.texto === "-") return { tipo: "menos", e: primaria(), t };
    if (t.texto === "(") {
      const e = suma();
      tomar(")");
      return e;
    }
    throw new NoSoportado(
      `No se entiende \`${t.texto}\` en la línea ${t.linea}.`,
    );
  };
  const producto = (): Expr => {
    let a = primaria();
    while (es("*") || es("/") || es("%")) {
      const t = tomar();
      a = { tipo: "binaria", op: t.texto, a, b: primaria(), t };
    }
    return a;
  };
  const suma = (): Expr => {
    let a = producto();
    while (es("+") || es("-")) {
      const t = tomar();
      a = { tipo: "binaria", op: t.texto, a, b: producto(), t };
    }
    return a;
  };

  const formato = (t: Token, args: (Expr | undefined)[]) => {
    const texto = t.valor as string;
    const crudo = t.texto;
    const partes: (string | Argumento)[] = [];
    let actual = "";
    let posicion = 0;
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (c === "{" && texto[i + 1] === "{") {
        actual += "{";
        i++;
      } else if (c === "}" && texto[i + 1] === "}") {
        actual += "}";
        i++;
      } else if (c === "{") {
        const fin = texto.indexOf("}", i);
        if (fin === -1)
          throw new NoSoportado("Falta cerrar una llave en el texto.");
        const dentro = texto.slice(i + 1, fin).trim();
        if (actual) partes.push(actual);
        actual = "";
        if (dentro === "")
          partes.push({ tipo: "posicion", e: args[posicion++], t });
        else if (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(dentro))
          partes.push({
            tipo: "nombre",
            nombre: dentro,
            linea: t.linea,
            columna: t.columna + Math.max(0, crudo.indexOf(`{${dentro}`)) + 1,
          });
        else
          throw new NoSoportado(`El formato {${dentro}} no es de esta clase.`);
        i = fin;
      } else actual += c;
    }
    if (actual) partes.push(actual);
    return { partes, usados: posicion };
  };

  const instrucciones: Instruccion[] = [];
  while (!es("}")) {
    if (!ver()) throw new NoSoportado("Falta la `}` que cierra main.");
    if (es("let")) {
      tomar("let");
      const mut = es("mut") ? (tomar(), true) : false;
      const nombre = tomar();
      if (nombre.tipo !== "nombre")
        throw new NoSoportado(
          `Después de let va un nombre, línea ${nombre.linea}.`,
        );
      let anotacion: string | undefined;
      if (es(":")) {
        tomar(":");
        if (es("&")) tomar("&");
        anotacion = tomar().texto;
      }
      tomar("=");
      const e = suma();
      tomar(";");
      instrucciones.push({ tipo: "let", nombre, mut, anotacion, e });
    } else if ((es("println") || es("print")) && es("!", 1) && es("(", 2)) {
      const t = tomar();
      tomar("!");
      tomar("(");
      const plantilla = tomar();
      if (plantilla.tipo !== "texto")
        throw new NoSoportado(
          `${t.texto}! empieza con un texto entre comillas.`,
        );
      const args: Expr[] = [];
      while (es(",")) {
        tomar(",");
        if (es(")")) break;
        args.push(suma());
      }
      tomar(")");
      tomar(";");
      const { partes, usados } = formato(plantilla, args);
      if (usados !== args.length)
        throw new NoSoportado(
          `En la línea ${t.linea} hay ${usados} {} y ${args.length} valores.`,
        );
      instrucciones.push({
        tipo: "imprimir",
        saltar: t.texto === "println",
        partes,
        t,
      });
    } else if (
      ver()?.tipo === "nombre" &&
      ["=", "+=", "-=", "*=", "/=", "%="].includes(ver(1)?.texto ?? "")
    ) {
      const nombre = tomar();
      const op = tomar().texto;
      const e = suma();
      tomar(";");
      instrucciones.push({ tipo: "asignar", nombre, op, e });
    } else {
      const t = ver()!;
      throw new NoSoportado(
        `La línea ${t.linea} usa algo que esta clase todavía no enseña.`,
      );
    }
  }
  tomar("}");
  if (ver()) throw new NoSoportado("Hay código después de main.");
  return instrucciones;
}

type Variable = {
  mut: boolean;
  tipo: "entero" | "texto";
  linea: number;
  columna: number;
  largo: number;
};

const distancia = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i]![j] = Math.min(
        d[i - 1]![j]! + 1,
        d[i]![j - 1]! + 1,
        d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return d[a.length]![b.length]!;
};

function revisarTipos(instrucciones: Instruccion[]): ErrorRust[] {
  const nombres: ErrorRust[] = [];
  const tipos: ErrorRust[] = [];
  const prestamos: ErrorRust[] = [];
  const vars = new Map<string, Variable>();
  const noExiste = (nombre: string, linea: number, columna: number) => {
    const parecido = [...vars.keys()]
      .map((v) => [v, distancia(v, nombre)] as const)
      .filter(([, d]) => d <= Math.max(1, Math.floor(nombre.length / 3)))
      .sort((a, b) => a[1] - b[1])[0]?.[0];
    nombres.push({
      codigo: "E0425",
      mensaje: `cannot find value \`${nombre}\` in this scope`,
      linea,
      columna,
      largo: nombre.length,
      etiqueta: parecido ? undefined : "not found in this scope",
      ayuda: parecido
        ? `a local variable with a similar name exists: \`${parecido}\``
        : undefined,
    });
  };
  const tipoDe = (e: Expr): "entero" | "texto" | undefined => {
    if (e.tipo === "entero") return "entero";
    if (e.tipo === "texto") return "texto";
    if (e.tipo === "nombre") {
      const v = vars.get(e.nombre);
      if (!v) {
        noExiste(e.nombre, e.t.linea, e.t.columna);
        return undefined;
      }
      return v.tipo;
    }
    if (e.tipo === "menos") return tipoDe(e.e);
    const a = tipoDe(e.a);
    const b = tipoDe(e.b);
    if (a && b && (a === "texto" || b === "texto")) {
      tipos.push({
        codigo: "E0369",
        mensaje: `cannot ${e.op === "+" ? "add" : "apply"} \`${b === "texto" ? "&str" : "{integer}"}\` ${e.op === "+" ? "to" : "with"} \`${a === "texto" ? "&str" : "{integer}"}\``,
        linea: e.t.linea,
        columna: e.t.columna,
        largo: 1,
      });
      return undefined;
    }
    return a && b ? "entero" : undefined;
  };
  for (const ins of instrucciones) {
    if (ins.tipo === "let") {
      const tipo = tipoDe(ins.e) ?? "entero";
      vars.set(ins.nombre.texto, {
        mut: ins.mut,
        tipo,
        linea: ins.nombre.linea,
        columna: ins.nombre.columna,
        largo: ins.nombre.texto.length,
      });
    } else if (ins.tipo === "asignar") {
      const v = vars.get(ins.nombre.texto);
      const tipo = tipoDe(ins.e);
      if (!v) {
        noExiste(ins.nombre.texto, ins.nombre.linea, ins.nombre.columna);
        continue;
      }
      if (tipo && tipo !== v.tipo)
        tipos.push({
          codigo: "E0308",
          mensaje: "mismatched types",
          linea: ins.nombre.linea,
          columna: ins.nombre.columna,
          largo: ins.nombre.texto.length,
        });
      if (!v.mut)
        prestamos.push({
          codigo: "E0384",
          mensaje: `cannot assign twice to immutable variable \`${ins.nombre.texto}\``,
          linea: ins.nombre.linea,
          columna: ins.nombre.columna,
          largo: ins.nombre.texto.length,
          etiqueta: "cannot assign twice to immutable variable",
          ayuda: `consider making this binding mutable: \`mut ${ins.nombre.texto}\``,
        });
    } else {
      for (const p of ins.partes) {
        if (typeof p === "string") continue;
        if (p.tipo === "nombre") {
          if (!vars.has(p.nombre)) noExiste(p.nombre, p.linea, p.columna);
        } else if (p.e) tipoDe(p.e);
      }
    }
  }
  if (nombres.length) return nombres;
  if (tipos.length) return tipos;
  return prestamos;
}

class Panico extends Error {}

const MAX = 2 ** 31 - 1;
const MIN = -(2 ** 31);

function correr(instrucciones: Instruccion[]): {
  salida: string[];
  panico?: string;
} {
  const valores = new Map<string, { valor: number | string; ancho: boolean }>();
  let texto = "";
  const revisar = (n: number, ancho: boolean, t: Token, que: string) => {
    if (!ancho && (n > MAX || n < MIN))
      throw new Panico(
        `thread 'main' panicked at src/main.rs:${t.linea}:${t.columna}:\nattempt to ${que} with overflow`,
      );
    return n;
  };
  const evaluar = (e: Expr, ancho: boolean): number | string => {
    if (e.tipo === "entero" || e.tipo === "texto") return e.valor;
    if (e.tipo === "nombre") return valores.get(e.nombre)!.valor;
    if (e.tipo === "menos") return -(evaluar(e.e, ancho) as number);
    const a = evaluar(e.a, ancho) as number;
    const b = evaluar(e.b, ancho) as number;
    const t = e.t;
    if ((e.op === "/" || e.op === "%") && b === 0)
      throw new Panico(
        `thread 'main' panicked at src/main.rs:${t.linea}:${t.columna}:\nattempt to ${e.op === "/" ? "divide by zero" : "calculate the remainder with a divisor of zero"}`,
      );
    if (e.op === "+") return revisar(a + b, ancho, t, "add");
    if (e.op === "-") return revisar(a - b, ancho, t, "subtract");
    if (e.op === "*") return revisar(a * b, ancho, t, "multiply");
    if (e.op === "/") return Math.trunc(a / b);
    return a % b;
  };
  try {
    for (const ins of instrucciones) {
      if (ins.tipo === "let") {
        const ancho = ["i64", "u64", "usize", "f64"].includes(
          ins.anotacion ?? "",
        );
        valores.set(ins.nombre.texto, { valor: evaluar(ins.e, ancho), ancho });
      } else if (ins.tipo === "asignar") {
        const v = valores.get(ins.nombre.texto)!;
        const nuevo = evaluar(ins.e, v.ancho);
        const op = ins.op[0];
        const actual = v.valor as number;
        v.valor =
          ins.op === "="
            ? nuevo
            : evaluar(
                {
                  tipo: "binaria",
                  op: op!,
                  a: { tipo: "entero", valor: actual, t: ins.nombre },
                  b: { tipo: "entero", valor: nuevo as number, t: ins.nombre },
                  t: ins.nombre,
                },
                v.ancho,
              );
      } else {
        for (const p of ins.partes) {
          if (typeof p === "string") texto += p;
          else if (p.tipo === "nombre")
            texto += String(valores.get(p.nombre)!.valor);
          else texto += String(evaluar(p.e!, false));
        }
        if (ins.saltar) texto += "\n";
      }
    }
  } catch (e) {
    if (e instanceof Panico)
      return { salida: lineas(texto), panico: e.message };
    throw e;
  }
  return { salida: lineas(texto) };
}

const lineas = (texto: string) => {
  const partes = texto.split("\n");
  if (partes.at(-1) === "") partes.pop();
  return partes;
};

export function ejecutar(
  codigo: string,
  sustituir: Sustitucion = {},
): Ejecucion {
  try {
    const instrucciones = analizar(leerTokens(codigo, sustituir));
    const errores = revisarTipos(instrucciones);
    if (errores.length) return { compila: false, errores };
    return { compila: true, ...correr(instrucciones) };
  } catch (e) {
    if (e instanceof ErrorSintaxis)
      return { compila: false, errores: [e.error] };
    if (e instanceof NoSoportado) return { compila: null, motivo: e.message };
    throw e;
  }
}

export function salidaDeRustc(
  codigo: string,
  errores: readonly ErrorRust[],
): string[] {
  const fuente = codigo.split("\n");
  const salida: string[] = [];
  for (const e of errores) {
    const ancho = String(e.linea).length;
    const margen = " ".repeat(ancho);
    salida.push(`error${e.codigo ? `[${e.codigo}]` : ""}: ${e.mensaje}`);
    salida.push(`${margen}--> src/main.rs:${e.linea}:${e.columna}`);
    salida.push(`${margen} |`);
    salida.push(`${e.linea} | ${fuente[e.linea - 1] ?? ""}`);
    const nota = e.etiqueta ?? (e.ayuda ? `help: ${e.ayuda}` : "");
    salida.push(
      `${margen} | ${" ".repeat(e.columna - 1)}${"^".repeat(e.largo)}${nota ? ` ${nota}` : ""}`,
    );
    if (e.etiqueta && e.ayuda) salida.push(`${margen} = help: ${e.ayuda}`);
    salida.push("");
  }
  salida.push(
    `error: could not compile due to ${errores.length} previous error${errores.length === 1 ? "" : "s"}`,
  );
  return salida;
}
