import { hashDe, indice, type Clave } from "./tabla-hash";

export type Sondeo = "lineal" | "cuadratico" | "doble";

export interface Reglas<K> {
  hash: (clave: K) => number;
  igual: (a: K, b: K) => boolean;
  rotulo: (clave: K) => string;
  mismo?: (a: K, b: K) => boolean;
}

export const CLAVES_SIMPLES: Reglas<Clave> = {
  hash: (clave) => hashDe(clave).hash,
  igual: (a, b) => a === b,
  rotulo: String,
};

interface Entrada<K> {
  id: number;
  clave: K;
}

type Celda<K> = Entrada<K> | "lapida" | null;

export interface CeldaFoto {
  estado: "vacia" | "lapida" | "viva";
  id?: number | undefined;
  rotulo?: string | undefined;
  hogar?: number | undefined;
  fuera?: boolean | undefined;
  repetida?: boolean | undefined;
}

export interface Foto {
  m: number;
  celdas: CeldaFoto[];
  vivas: number;
  lapidas: number;
}

export type Fase =
  | "inicio"
  | "umbral"
  | "hash"
  | "ocupada"
  | "salta-lapida"
  | "vacia"
  | "coloca"
  | "reusa"
  | "reemplaza"
  | "encuentra"
  | "no-esta"
  | "sin-vacias"
  | "borra"
  | "lapida"
  | "crece"
  | "muta";

export type Op = "poner" | "buscar" | "borrar" | "rehash" | "mutar";

export interface PasoTabla {
  fase: Fase;
  op?: Op | undefined;
  texto: string;
  foto: Foto;
  clave?: string | undefined;
  hash?: number | undefined;
  hogar?: number | undefined;
  cursor?: number | undefined;
  intento?: number | undefined;
  ruta?: readonly number[] | undefined;
  nueva?: number | undefined;
  perdida?: boolean | undefined;
  responde?: number | undefined;
  preguntaFinal?: boolean | undefined;
}

export interface Opciones<K> {
  m: number;
  reglas: Reglas<K>;
  umbral?: number;
  sondeo?: Sondeo;
  vaciarAlBorrar?: boolean;
  noContarLapidas?: boolean;
  sinComprobar?: boolean;
  grabar?: boolean;
}

const formato = (n: number) => n.toLocaleString("es");
const coma = (v: number, d = 2) => v.toFixed(d).replace(".", ",");
export const sondeos = (n: number) => `${n} ${n === 1 ? "sondeo" : "sondeos"}`;

export class TablaSondeo<K> {
  m: number;
  vivas = 0;
  lapidas = 0;
  ultimos = 0;
  total = 0;
  readonly reglas: Reglas<K>;
  readonly umbral: number;
  readonly sondeo: Sondeo;
  private readonly vaciarAlBorrar: boolean;
  private readonly noContarLapidas: boolean;
  private readonly sinComprobar: boolean;
  private readonly grabar: boolean;
  private celdas: Celda<K>[];
  private siguienteId = 0;
  private pasos: PasoTabla[] = [];

  constructor(o: Opciones<K>) {
    this.m = o.m;
    this.reglas = o.reglas;
    this.umbral = o.umbral ?? 0.7;
    this.sondeo = o.sondeo ?? "lineal";
    this.vaciarAlBorrar = o.vaciarAlBorrar ?? false;
    this.noContarLapidas = o.noContarLapidas ?? false;
    this.sinComprobar = o.sinComprobar ?? false;
    this.grabar = o.grabar ?? true;
    this.celdas = Array.from({ length: o.m }, () => null);
  }

  posicion(hash: number, k: number) {
    const h = indice(hash, this.m);
    if (this.sondeo === "lineal") return (h + k) % this.m;
    if (this.sondeo === "cuadratico") return (h + k * k) % this.m;
    const salto = 1 + indice(Math.floor(hash / this.m), this.m - 1);
    return (h + k * salto) % this.m;
  }

  localizar(clave: K) {
    const hash = this.reglas.hash(clave);
    for (let k = 0; k < this.m; k++) {
      const c = this.posicion(hash, k);
      const celda = this.celdas[c]!;
      if (celda === null) return -1;
      if (celda !== "lapida" && this.reglas.igual(celda.clave, clave)) return c;
    }
    return -1;
  }

  private alcanzable(entrada: Entrada<K>, donde: number) {
    const hash = this.reglas.hash(entrada.clave);
    for (let k = 0; k < this.m; k++) {
      const c = this.posicion(hash, k);
      if (c === donde) return true;
      if (this.celdas[c] === null) return false;
    }
    return false;
  }

  private mismo(a: K, b: K) {
    return (this.reglas.mismo ?? this.reglas.igual)(a, b);
  }

  private presente(clave: K) {
    return this.celdas.some(
      (c) => c !== null && c !== "lapida" && this.mismo(c.clave, clave),
    );
  }

  foto(): Foto {
    const celdas: CeldaFoto[] = this.celdas.map((celda, i) => {
      if (celda === null) return { estado: "vacia" };
      if (celda === "lapida") return { estado: "lapida" };
      return {
        estado: "viva",
        id: celda.id,
        rotulo: this.reglas.rotulo(celda.clave),
        hogar: indice(this.reglas.hash(celda.clave), this.m),
        fuera: !this.alcanzable(celda, i),
        repetida: this.celdas.some(
          (otra) =>
            otra !== null &&
            otra !== "lapida" &&
            otra !== celda &&
            this.mismo(otra.clave, celda.clave),
        ),
      };
    });
    return { m: this.m, celdas, vivas: this.vivas, lapidas: this.lapidas };
  }

  inicio(texto: string): PasoTabla {
    return { fase: "inicio", texto, foto: this.foto() };
  }

  private anota(paso: () => Omit<PasoTabla, "foto">) {
    if (this.grabar) this.pasos.push({ ...paso(), foto: this.foto() });
  }

  private sondea() {
    this.ultimos++;
    this.total++;
  }

  private llegada(clave: K) {
    const hash = this.reglas.hash(clave);
    const hogar = indice(hash, this.m);
    const rotulo = this.reglas.rotulo(clave);
    this.anota(() => ({
      fase: "hash",
      texto: `hash(${rotulo}) = ${formato(hash)}, y ${formato(hash)} mod ${this.m} = ${hogar}. La búsqueda empieza en la cubeta ${hogar}.`,
      clave: rotulo,
      hash,
      hogar,
    }));
    return { hash, hogar, rotulo };
  }

  private colocar(clave: K, c: number) {
    const id = this.siguienteId++;
    if (this.celdas[c] === "lapida") this.lapidas--;
    this.celdas[c] = { id, clave };
    this.vivas++;
    return id;
  }

  private ocupacion() {
    return this.noContarLapidas ? this.vivas : this.vivas + this.lapidas;
  }

  private poner(clave: K) {
    const yaEsta = this.localizar(clave) >= 0;
    const carga = (this.ocupacion() + 1) / this.m;
    const rotulo = this.reglas.rotulo(clave);
    if (!yaEsta && carga > this.umbral) {
      this.anota(() => ({
        fase: "umbral",
        texto: `Con esta clave serían ${this.ocupacion() + 1} cubetas usadas de ${this.m}: ${coma(carga)}, por encima de ${coma(this.umbral, 1)}. Antes de entrar, la tabla crece.`,
        clave: rotulo,
      }));
      this.rehash(this.m * 2);
    }
    const { hash, hogar } = this.llegada(clave);
    const ruta: number[] = [];
    let primera = -1;
    let destino = -1;
    for (let k = 0; k < this.m; k++) {
      const c = this.posicion(hash, k);
      this.sondea();
      ruta.push(c);
      const celda = this.celdas[c]!;
      const base = () => ({
        clave: rotulo,
        hash,
        hogar,
        cursor: c,
        intento: k,
        ruta: [...ruta],
      });
      if (celda === null) {
        destino = primera >= 0 ? primera : c;
        this.anota(() => ({
          ...base(),
          fase: "vacia",
          texto:
            primera >= 0
              ? `Cubeta ${c}: vacía. Ahora sí sabe que ${rotulo} no está en la tabla, y vuelve a la primera lápida que vio.`
              : `Cubeta ${c}: libre.`,
        }));
        break;
      }
      if (celda === "lapida") {
        if (this.sinComprobar) {
          destino = c;
          this.anota(() => ({
            ...base(),
            fase: "salta-lapida",
            texto: `Cubeta ${c}: una lápida. Este programa la usa enseguida, sin mirar lo que hay más adelante.`,
          }));
          break;
        }
        if (primera < 0) primera = c;
        this.anota(() => ({
          ...base(),
          fase: "salta-lapida",
          texto:
            primera === c
              ? `Cubeta ${c}: una lápida. La recuerda, pero sigue: ${rotulo} podría estar más adelante.`
              : `Cubeta ${c}: otra lápida. Sigue.`,
        }));
        continue;
      }
      if (this.reglas.igual(celda.clave, clave)) {
        this.anota(() => ({
          ...base(),
          fase: "reemplaza",
          texto: `Cubeta ${c}: ya está ${rotulo}. Se actualiza su valor y no se añade otra entrada.`,
        }));
        return;
      }
      this.anota(() => ({
        ...base(),
        fase: "ocupada",
        texto: `Cubeta ${c}: la ocupa ${this.reglas.rotulo(celda.clave)}. Prueba la siguiente.`,
      }));
    }
    if (destino < 0) destino = primera;
    if (destino < 0) {
      this.anota(() => ({
        fase: "sin-vacias",
        texto: `Las ${this.m} cubetas están ocupadas: ${rotulo} no cabe.`,
        clave: rotulo,
        ruta: [...ruta],
      }));
      return;
    }
    const reusa = this.celdas[destino] === "lapida";
    const nueva = this.colocar(clave, destino);
    this.anota(() => ({
      fase: reusa ? "reusa" : "coloca",
      texto: reusa
        ? `${rotulo} entra en la cubeta ${destino}, sobre la lápida. Queda más cerca de su inicio y la marca desaparece.`
        : ruta.length > 1
          ? `${rotulo} queda en la cubeta ${destino}, tras ${sondeos(ruta.length)}.`
          : `${rotulo} entra en la cubeta ${destino} al primer intento.`,
      clave: rotulo,
      hash,
      hogar,
      cursor: destino,
      ruta: [...ruta],
      nueva,
    }));
  }

  private recorrer(clave: K) {
    const { hash, hogar, rotulo } = this.llegada(clave);
    const ruta: number[] = [];
    for (let k = 0; k < this.m; k++) {
      const c = this.posicion(hash, k);
      this.sondea();
      ruta.push(c);
      const celda = this.celdas[c]!;
      const base = () => ({
        clave: rotulo,
        hash,
        hogar,
        cursor: c,
        intento: k,
        ruta: [...ruta],
      });
      if (celda === null) return { encontrada: -1, ruta, base, rotulo };
      if (celda === "lapida") {
        this.anota(() => ({
          ...base(),
          fase: "salta-lapida",
          texto: `Cubeta ${c}: una lápida. Aquí hubo algo: sigue buscando.`,
        }));
        continue;
      }
      if (this.reglas.igual(celda.clave, clave))
        return { encontrada: c, ruta, base, rotulo };
      this.anota(() => ({
        ...base(),
        fase: "ocupada",
        texto: `Cubeta ${c}: está ${this.reglas.rotulo(celda.clave)}, que no es ${rotulo}. Sigue.`,
      }));
    }
    return { encontrada: -2, ruta, base: () => ({}), rotulo };
  }

  private buscar(clave: K) {
    const { encontrada, ruta, base, rotulo } = this.recorrer(clave);
    if (encontrada >= 0)
      return this.anota(() => ({
        ...base(),
        fase: "encuentra",
        texto: `Cubeta ${encontrada}: ahí está ${rotulo}, tras ${sondeos(ruta.length)}.`,
      }));
    if (encontrada === -2)
      return this.anota(() => ({
        fase: "sin-vacias",
        texto: `Revisó las ${this.m} cubetas y volvió al inicio. No hay ninguna vacía que la detenga, así que esta búsqueda tuvo que recorrer toda la tabla.`,
        clave: rotulo,
        ruta: [...ruta],
      }));
    const perdida = this.presente(clave);
    this.anota(() => ({
      ...base(),
      fase: "no-esta",
      perdida,
      texto: perdida
        ? `Cubeta ${ruta.at(-1)}: vacía, así que responde que ${rotulo} no está. Pero está: se perdió para quien busca.`
        : `Cubeta ${ruta.at(-1)}: vacía. Si ${rotulo} existiera, se habría colocado aquí. No está.`,
    }));
  }

  private borrar(clave: K) {
    const { encontrada, ruta, base, rotulo } = this.recorrer(clave);
    if (encontrada < 0)
      return this.anota(() => ({
        ...base(),
        fase: "no-esta",
        texto: `${rotulo} no está: no hay nada que borrar.`,
      }));
    this.vivas--;
    if (this.vaciarAlBorrar) {
      this.celdas[encontrada] = null;
      return this.anota(() => ({
        ...base(),
        fase: "borra",
        texto: `Encontró ${rotulo} tras ${sondeos(ruta.length)} y deja la cubeta ${encontrada} vacía.`,
      }));
    }
    this.celdas[encontrada] = "lapida";
    this.lapidas++;
    this.anota(() => ({
      ...base(),
      fase: "lapida",
      texto: `Encontró ${rotulo} y deja una lápida en la cubeta ${encontrada}: «aquí hubo algo, sigue buscando».`,
    }));
  }

  rehash(nuevo = this.m) {
    const vivas = this.celdas.filter(
      (c): c is Entrada<K> => c !== null && c !== "lapida",
    );
    const antes = this.m;
    const quitadas = this.lapidas;
    this.m = nuevo;
    this.celdas = Array.from({ length: nuevo }, () => null);
    this.vivas = 0;
    this.lapidas = 0;
    for (const e of vivas) this.colocarDeNuevo(e);
    this.anota(() => ({
      fase: "crece",
      op: "rehash",
      texto:
        nuevo === antes
          ? `Rehash con ${nuevo} cubetas: solo se reinsertan las ${vivas.length} claves vivas. Las ${quitadas} lápidas se quedan atrás.`
          : `La tabla pasa de ${antes} a ${nuevo} cubetas y se reinsertan las ${vivas.length} claves vivas. ${quitadas ? `Las ${quitadas} lápidas se quedan atrás.` : "Cada una recalcula su cubeta."}`,
    }));
  }

  private colocarDeNuevo(e: Entrada<K>) {
    const hash = this.reglas.hash(e.clave);
    for (let k = 0; k < this.m; k++) {
      const c = this.posicion(hash, k);
      if (this.celdas[c] === null) {
        this.celdas[c] = e;
        this.vivas++;
        return;
      }
    }
  }

  mutar(rotulo: string, cambio: (clave: K) => void, texto: string) {
    const entrada = this.celdas.find(
      (c): c is Entrada<K> =>
        c !== null && c !== "lapida" && this.reglas.rotulo(c.clave) === rotulo,
    );
    if (entrada) cambio(entrada.clave);
    this.anota(() => ({ fase: "muta", texto }));
  }

  ejecutar(op: "poner" | "buscar" | "borrar", clave: K): PasoTabla[] {
    this.pasos = [];
    this.ultimos = 0;
    this[op](clave);
    const pasos = this.pasos.map((p) => ({ ...p, op: p.op ?? op }));
    this.pasos = [];
    return pasos;
  }

  ejecutarRehash(nuevo = this.m): PasoTabla[] {
    this.pasos = [];
    this.rehash(nuevo);
    const pasos = this.pasos;
    this.pasos = [];
    return pasos;
  }

  tomarPasos(): PasoTabla[] {
    const pasos = this.pasos.map((p) => ({
      ...p,
      op: p.op ?? ("mutar" as Op),
    }));
    this.pasos = [];
    return pasos;
  }

  sumaSondeosConExito() {
    let suma = 0;
    for (const c of this.celdas) {
      if (c === null || c === "lapida") continue;
      const hash = this.reglas.hash(c.clave);
      for (let k = 0; k < this.m; k++) {
        suma++;
        if (this.celdas[this.posicion(hash, k)] === c) break;
      }
    }
    return suma;
  }

  sumaSondeosSinExito() {
    const inicio = this.celdas.findIndex((c) => c === null);
    if (inicio < 0) return this.m * this.m;
    let suma = 0;
    let distancia = 0;
    for (let paso = 0; paso < this.m; paso++) {
      const c = (inicio - paso + this.m) % this.m;
      distancia = this.celdas[c] === null ? 1 : distancia + 1;
      suma += distancia;
    }
    return suma;
  }
}

export interface Racimo {
  inicio: number;
  largo: number;
}

export function racimos(foto: Foto): Racimo[] {
  const { m, celdas } = foto;
  const usada = (i: number) => celdas[(i + m) % m]!.estado !== "vacia";
  if (celdas.every((c) => c.estado !== "vacia"))
    return [{ inicio: 0, largo: m }];
  const out: Racimo[] = [];
  for (let i = 0; i < m; i++) {
    if (!usada(i) || usada(i - 1)) continue;
    let largo = 0;
    while (usada(i + largo)) largo++;
    out.push({ inicio: i, largo });
  }
  return out;
}

export function atraccion(foto: Foto): number[] {
  const { m, celdas } = foto;
  const cuenta = Array.from({ length: m }, () => 0);
  if (celdas.every((c) => c.estado !== "vacia")) return cuenta;
  for (let hogar = 0; hogar < m; hogar++) {
    let c = hogar;
    while (celdas[c]!.estado !== "vacia") c = (c + 1) % m;
    cuenta[c]!++;
  }
  return cuenta;
}
