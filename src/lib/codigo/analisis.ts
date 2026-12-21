export type Regla = {
  contiene: string | readonly string[];
  ausente?: boolean;
  mensaje: string;
};

export type Revision = { bien: true } | { bien: false; mensaje: string };

const palabra = /[\p{L}\p{N}_]/u;

export function normalizar(codigo: string): string {
  let salida = "";
  let espacio = false;
  let i = 0;
  const n = codigo.length;
  const emitir = (texto: string) => {
    if (
      espacio &&
      salida &&
      palabra.test(salida[salida.length - 1] ?? "") &&
      palabra.test(texto[0] ?? "")
    )
      salida += " ";
    espacio = false;
    salida += texto;
  };
  while (i < n) {
    const c = codigo[i] ?? "";
    const sig = codigo[i + 1];
    if (c === "/" && sig === "/") {
      while (i < n && codigo[i] !== "\n") i++;
      espacio = true;
      continue;
    }
    if (c === "/" && sig === "*") {
      let nivel = 1;
      i += 2;
      while (i < n && nivel > 0) {
        if (codigo[i] === "/" && codigo[i + 1] === "*") {
          nivel++;
          i += 2;
        } else if (codigo[i] === "*" && codigo[i + 1] === "/") {
          nivel--;
          i += 2;
        } else i++;
      }
      espacio = true;
      continue;
    }
    if (c === '"') {
      let j = i + 1;
      while (j < n && codigo[j] !== '"') j += codigo[j] === "\\" ? 2 : 1;
      emitir(codigo.slice(i, Math.min(j + 1, n)));
      i = j + 1;
      continue;
    }
    if (/\s/u.test(c)) {
      espacio = true;
      i++;
      continue;
    }
    emitir(c);
    i++;
  }
  return salida;
}

const alternativas = (regla: Regla): readonly string[] =>
  typeof regla.contiene === "string" ? [regla.contiene] : regla.contiene;

function aparece(regla: Regla, normal: string): boolean {
  return alternativas(regla).some((a) => normal.includes(normalizar(a)));
}

export function revisar(codigo: string, reglas: readonly Regla[]): Revision {
  const normal = normalizar(codigo);
  for (const regla of reglas) {
    const esta = aparece(regla, normal);
    if (regla.ausente ? esta : !esta)
      return { bien: false, mensaje: regla.mensaje };
  }
  return { bien: true };
}

export function problemasDelEjercicio(ejercicio: {
  inicio: string;
  solucion: string;
  reglas: readonly Regla[];
}): string[] {
  const problemas: string[] = [];
  if (!ejercicio.reglas.length) problemas.push("El ejercicio no tiene reglas.");
  for (const [i, regla] of ejercicio.reglas.entries()) {
    const lista = alternativas(regla);
    if (!lista.length || lista.some((a) => !normalizar(a)))
      problemas.push(`La regla ${i + 1} tiene una alternativa vacía.`);
  }
  if (problemas.length) return problemas;
  const solucion = revisar(ejercicio.solucion, ejercicio.reglas);
  if (!solucion.bien)
    problemas.push(`La solución no pasa: «${solucion.mensaje}».`);
  if (revisar(ejercicio.inicio, ejercicio.reglas).bien)
    problemas.push("El código de inicio ya pasa todas las reglas.");
  return problemas;
}
