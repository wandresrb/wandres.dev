import type {
  Bloque,
  Caja,
  EstadoCaja,
  Fallo,
  FotoMemoria,
  Intervalos,
  Marco,
} from "./cpp-traza";

const fallo = (id: string, titulo: string, norma: string): Fallo => ({
  id,
  titulo,
  norma,
});

export const FALLOS = {
  "sin-objeto": fallo(
    "sin-objeto",
    "Usas un objeto que nunca nació",
    "[basic.life]",
  ),
  destruido: fallo(
    "destruido",
    "Usas un objeto después de su destructor",
    "[basic.life]",
  ),
  liberado: fallo(
    "liberado",
    "Usas memoria que ya devolviste",
    "[basic.stc.general]",
  ),
  "local-muerto": fallo(
    "local-muerto",
    "Colgante: ese local ya no existe",
    "[basic.stc.auto]",
  ),
  "doble-destruir": fallo(
    "doble-destruir",
    "Destruyes dos veces el mismo objeto",
    "[class.dtor]",
  ),
  "doble-liberar": fallo(
    "doble-liberar",
    "Devuelves dos veces la misma memoria",
    "free, C23 7.24.3",
  ),
  "construir-encima": fallo(
    "construir-encima",
    "Construyes sobre un objeto vivo: su destructor nunca corre",
    "[basic.life]",
  ),
  "liberar-con-vida": fallo(
    "liberar-con-vida",
    "Devuelves la memoria con el objeto vivo: su destructor nunca corre",
    "[basic.life]",
  ),
  "sin-memoria": fallo(
    "sin-memoria",
    "No hay memoria reservada",
    "[basic.stc.dynamic]",
  ),
  "doble-reservar": fallo(
    "doble-reservar",
    "Pisaste el único puntero a esa memoria: nadie podrá devolverla",
    "fuga de memoria",
  ),
};
export type IdFallo = keyof typeof FALLOS;

const CRECE = 2;

export interface Cosa {
  id: string;
  nombre: string;
  tipo: string;
  valor?: string | undefined;
  estado: EstadoCaja;
  sitio: string;
  traza?: boolean | undefined;
  hacia?: string | undefined;
}

export interface Bloq {
  id: string;
  etiqueta: string;
  bytes: number;
  ranuras: string[];
  liberado: boolean;
}

interface MarcoVivo {
  id: string;
  funcion: string;
  terminado: boolean;
}

export class Memoria {
  protected cosas = new Map<string, Cosa>();
  protected bloques = new Map<string, Bloq>();
  protected marcos: MarcoVivo[] = [];
  protected salida: string[] = [];
  private ids = 0;
  protected tramos: Intervalos = { reloj: 0 };
  protected foco: string | undefined;
  protected falloActual: Fallo | undefined;
  readonly fallos: IdFallo[] = [];
  excepcion: FotoMemoria["excepcion"];

  constructor(
    funcion = "main",
    private verbos: readonly [string, string] = ["nace", "muere"],
  ) {
    this.entrar(funcion);
  }

  protected id(prefijo: string) {
    return `${prefijo}${++this.ids}`;
  }
  protected marco() {
    return this.marcos.filter((m) => !m.terminado).at(-1)!;
  }
  protected de(nombre: string) {
    const cosa = [...this.cosas.values()].findLast((c) => c.nombre === nombre);
    if (!cosa) throw new Error(`No existe ${nombre}`);
    return cosa;
  }
  protected bloque(id: string | undefined) {
    return id === undefined ? undefined : this.bloques.get(id);
  }
  protected caer(id: IdFallo, texto?: string) {
    this.falloActual = FALLOS[id];
    this.fallos.push(id);
    return texto ?? `${FALLOS[id].titulo}. La norma no dice qué pasa.`;
  }
  protected empezar() {
    this.foco = undefined;
    this.falloActual = undefined;
  }
  protected crear(
    datos: Omit<Cosa, "id" | "estado"> & { estado?: EstadoCaja },
  ) {
    const id = this.id("o");
    this.cosas.set(id, { estado: "sin-construir", ...datos, id });
    this.foco = id;
    return this.cosas.get(id)!;
  }
  protected avisar(c: Cosa, verbo: string) {
    if (c.traza) this.salida.push(`${verbo} ${c.valor}`);
  }

  protected motivo(c: Cosa): IdFallo | undefined {
    const bloque = this.bloque(c.hacia);
    if (bloque?.liberado) return "liberado";
    const objeto =
      this.cosas.get(c.hacia ?? bloque?.ranuras[0] ?? "") ??
      this.cosas.get(bloque?.ranuras[0] ?? "");
    if (!objeto)
      return c.hacia?.startsWith("o") ? "local-muerto" : "sin-objeto";
    if (this.bloque(objeto.sitio)?.liberado) return "liberado";
    if (this.marcos.find((m) => m.id === objeto.sitio)?.terminado)
      return "local-muerto";
    if (objeto.estado === "sin-construir") return "sin-objeto";
    if (objeto.estado === "destruido") return "destruido";
    return undefined;
  }

  estadoDe(nombre: string) {
    return this.motivo(this.de(nombre)) ?? "vivo";
  }

  foto(): FotoMemoria {
    const caja = (c: Cosa): Caja => ({
      id: c.id,
      nombre: c.nombre,
      tipo: c.tipo,
      estado: c.estado,
      foco: this.foco === c.id,
      ...(c.valor !== undefined && c.estado === "vivo" && { valor: c.valor }),
    });
    const en = (sitio: string) =>
      [...this.cosas.values()].filter((c) => c.sitio === sitio).map(caja);
    const pila: Marco[] = this.marcos.map((m) => ({
      id: m.id,
      funcion: m.funcion,
      cajas: en(m.id),
      ...(m.terminado && { terminado: true }),
    }));
    const monton: Bloque[] = [...this.bloques.values()].map((b) => ({
      id: b.id,
      etiqueta: b.etiqueta,
      bytes: b.bytes,
      cajas: b.ranuras.map((r) => caja(this.cosas.get(r)!)),
      liberado: b.liberado,
      foco: this.foco === b.id,
    }));
    const punteros = [...this.cosas.values()]
      .filter((c) => c.hacia !== undefined)
      .map((c) => ({
        id: c.id,
        desde: c.id,
        hacia: c.hacia!,
        colgante: this.motivo(c) !== undefined,
      }));
    return {
      estaticos: en("estatica"),
      pila,
      monton,
      punteros,
      salida: [...this.salida],
      intervalos: structuredClone(this.tramos),
      ...(this.excepcion && { excepcion: this.excepcion }),
      ...(this.falloActual && { fallo: this.falloActual }),
    };
  }

  entrar(funcion: string) {
    this.empezar();
    this.foco = this.id("m");
    this.marcos.push({ id: this.foco, funcion, terminado: false });
    return `Se entra en ${funcion}.`;
  }

  salir() {
    this.empezar();
    const marco = this.marco();
    const propias = [...this.cosas.values()].filter(
      (c) => c.sitio === marco.id,
    );
    for (const c of propias.reverse())
      if (c.estado === "vivo") this.morirCosa(c);
    const ajenas = [...this.cosas.values()].filter((c) => c.sitio !== marco.id);
    const retenido = ajenas.some((c) => propias.some((p) => p.id === c.hacia));
    if (retenido) marco.terminado = true;
    else {
      this.marcos = this.marcos.filter((m) => m !== marco);
      propias.forEach((c) => this.cosas.delete(c.id));
    }
    return `${marco.funcion} termina: sus locales acaban su vida.`;
  }

  protected morirCosa(c: Cosa) {
    this.avisar(c, this.verbos[1]);
    c.estado = "destruido";
    this.foco = c.id;
  }
  protected nacerCosa(c: Cosa) {
    c.estado = "vivo";
    this.foco = c.id;
    this.avisar(c, this.verbos[0]);
  }

  declarar(nombre: string, tipo: string, valor?: string, traza = true) {
    this.empezar();
    return this.crear({ nombre, tipo, valor, traza, sitio: this.marco().id })
      .id;
  }
  nacer(nombre: string) {
    this.empezar();
    this.nacerCosa(this.de(nombre));
    return `Corre el constructor de ${nombre}.`;
  }
  morir(nombre: string) {
    this.empezar();
    this.morirCosa(this.de(nombre));
    return `Corre el destructor de ${nombre}.`;
  }

  local(nombre: string, tipo: string, valor?: string, traza = false) {
    this.declarar(nombre, tipo, valor, traza);
    this.nacer(nombre);
    return `${nombre} nace al llegar a su declaración.`;
  }

  estatica(nombre: string, tipo: string, valor: string) {
    this.empezar();
    this.nacerCosa(
      this.crear({ nombre, tipo, valor, traza: true, sitio: "estatica" }),
    );
    return `${nombre} nace una sola vez y vive hasta el final del programa.`;
  }

  private destino(a: string) {
    const [, vector, k] = /^(\w+)\[(\d+)\]$/.exec(a) ?? [];
    if (vector) return this.bloque(this.de(vector).hacia)!.ranuras[Number(k)];
    if (a.startsWith("*"))
      return this.bloque(this.de(a.slice(1)).hacia)?.ranuras[0];
    if (a.startsWith("=")) return this.de(a.slice(1)).hacia;
    return this.de(a).id;
  }

  puntero(nombre: string, tipo: string, a?: string) {
    this.empezar();
    const hacia = a === undefined ? undefined : this.destino(a);
    this.crear({
      nombre,
      tipo,
      valor: "dirección",
      estado: "vivo",
      sitio: this.marco().id,
      hacia,
    });
    return `${nombre} es una variable aparte que guarda una dirección.`;
  }

  referencia(nombre: string, tipo: string, a: string, enLlamador = false) {
    this.empezar();
    const vivos = this.marcos.filter((m) => !m.terminado);
    const sitio = (enLlamador ? vivos.at(-2)! : vivos.at(-1)!).id;
    this.crear({
      nombre,
      tipo,
      valor: "otro nombre",
      estado: "vivo",
      sitio,
      hacia: this.destino(a),
    });
    return `${nombre} es otro nombre para ${a}. No hay objeto nuevo.`;
  }

  reservar(puntero: string, tipo: string, bytes: number, etiqueta?: string) {
    this.empezar();
    const previo = [...this.cosas.values()].find((c) => c.nombre === puntero);
    const anterior = this.bloque(previo?.hacia);
    if (anterior && !anterior.liberado) this.caer("doble-reservar");
    const id = this.id("b");
    this.bloques.set(id, {
      id,
      etiqueta: etiqueta ?? `${bytes} bytes`,
      bytes,
      ranuras: [],
      liberado: false,
    });
    if (previo) previo.hacia = id;
    else
      this.crear({
        nombre: puntero,
        tipo: `${tipo}*`,
        valor: "dirección",
        estado: "vivo",
        sitio: this.marco().id,
        hacia: id,
      });
    this.foco = id;
    this.tramos = { reloj: this.tramos.reloj + 1 };
    this.tramos.almacenamiento = { desde: this.tramos.reloj };
    return `Se reservan ${bytes} bytes. Es memoria sin objeto: lo que hubiera antes sigue ahí.`;
  }

  construir(puntero: string, valor: string) {
    this.empezar();
    const p = this.de(puntero);
    const bloque = this.bloque(p.hacia);
    if (!bloque || bloque.liberado)
      return this.caer(
        bloque ? "liberado" : "sin-memoria",
        "No hay memoria donde construir: el constructor escribiría en un sitio que no es tuyo.",
      );
    const previo = this.cosas.get(bloque.ranuras[0] ?? "");
    const encima = previo?.estado === "vivo";
    if (previo) this.cosas.delete(previo.id);
    const o = this.crear({
      nombre: `*${puntero}`,
      tipo: p.tipo.replace(/\*$/, ""),
      valor,
      traza: p.tipo.startsWith("Traza"),
      sitio: bloque.id,
    });
    bloque.ranuras = [o.id];
    this.nacerCosa(o);
    this.tramos.reloj += 1;
    this.tramos.vida = { desde: this.tramos.reloj };
    if (encima) this.caer("construir-encima");
    return "Corre el constructor. Aquí empieza la vida del objeto.";
  }

  destruir(puntero: string) {
    this.empezar();
    const bloque = this.bloque(this.de(puntero).hacia);
    const o = this.cosas.get(bloque?.ranuras[0] ?? "");
    if (!o || o.estado === "sin-construir" || o.estado === "liberado")
      return this.caer(
        bloque?.liberado ? "liberado" : "sin-objeto",
        "Aquí no hay ningún objeto que destruir: el destructor correría sobre bytes.",
      );
    if (o.estado === "destruido")
      return this.caer(
        "doble-destruir",
        "Ese objeto ya terminó su vida: el destructor corre sobre algo que no vive.",
      );
    this.morirCosa(o);
    this.tramos.reloj += 1;
    if (this.tramos.vida) this.tramos.vida.hasta = this.tramos.reloj;
    return "Corre el destructor y la vida termina. La memoria sigue reservada.";
  }

  liberar(puntero: string) {
    this.empezar();
    const bloque = this.bloque(this.de(puntero).hacia);
    if (!bloque) return this.caer("sin-memoria", "No hay nada que devolver.");
    if (bloque.liberado)
      return this.caer("doble-liberar", "Esa memoria ya se devolvió.");
    this.tramos.reloj += 1;
    const conVida = bloque.ranuras.some(
      (r) => this.cosas.get(r)!.estado === "vivo",
    );
    if (conVida) {
      this.caer("liberar-con-vida");
      if (this.tramos.vida) this.tramos.vida.hasta = this.tramos.reloj;
    }
    this.soltar(bloque);
    if (this.tramos.almacenamiento)
      this.tramos.almacenamiento.hasta = this.tramos.reloj;
    return "La memoria vuelve al sistema. El puntero sigue guardando la dirección, pero ya no apunta a nada tuyo.";
  }

  protected soltar(bloque: Bloq) {
    bloque.liberado = true;
    bloque.ranuras.forEach((r) => {
      const c = this.cosas.get(r)!;
      c.estado = "liberado";
      c.traza = false;
    });
    this.foco = bloque.id;
  }

  usar(por: string, o: { escribe?: string; imprime?: boolean } = {}) {
    this.empezar();
    const c = this.de(por);
    this.foco = c.id;
    if (c.hacia !== undefined || c.tipo.endsWith("*")) {
      const motivo = this.motivo(c);
      if (motivo) return this.caer(motivo);
    }
    const bloque = this.bloque(c.hacia);
    const objeto = this.cosas.get(bloque?.ranuras[0] ?? c.hacia ?? c.id)!;
    this.foco = objeto.id;
    if (o.escribe !== undefined) objeto.valor = o.escribe;
    if (o.imprime && objeto.valor) this.salida.push(objeto.valor);
    return o.escribe === undefined
      ? `${por} lee el objeto: vale ${objeto.valor}.`
      : `${por} escribe ${o.escribe} en el objeto.`;
  }

  protected bloqueDeEnteros(
    capacidad: number,
    valores: readonly (string | undefined)[],
  ) {
    const id = this.id("b");
    const ranuras = Array.from(
      { length: capacidad },
      (_, k) =>
        this.crear({
          nombre: `[${k}]`,
          tipo: "int",
          valor: valores[k],
          estado: valores[k] === undefined ? "sin-construir" : "vivo",
          sitio: id,
        }).id,
    );
    this.bloques.set(id, {
      id,
      etiqueta: `capacidad ${capacidad}`,
      bytes: capacidad * 4,
      ranuras,
      liberado: false,
    });
    return id;
  }

  vector(nombre: string, valores: readonly number[]) {
    this.empezar();
    const hacia = this.bloqueDeEnteros(valores.length, valores.map(String));
    this.crear({
      nombre,
      tipo: "std::vector<int>",
      valor: "dirección",
      estado: "vivo",
      sitio: this.marco().id,
      hacia,
    });
    return `${nombre} guarda sus enteros en un bloque del montón, con capacidad para ${valores.length}.`;
  }

  push(nombre: string, valor: number) {
    this.empezar();
    const v = this.de(nombre);
    const viejo = this.bloque(v.hacia)!;
    const celdas = viejo.ranuras.map((r) => this.cosas.get(r)!);
    const hueco = celdas.find((c) => c.estado === "sin-construir");
    if (hueco) {
      hueco.valor = String(valor);
      this.nacerCosa(hueco);
      return `Queda capacidad: ${valor} se construye en el primer hueco.`;
    }
    const capacidad = celdas.length * CRECE;
    v.hacia = this.bloqueDeEnteros(capacidad, [
      ...celdas.map((c) => c.valor),
      String(valor),
    ]);
    this.foco = v.hacia;
    return `No cabe. Reserva otro bloque con capacidad ${capacidad}, copia los elementos y construye el ${valor}.`;
  }

  soltarViejo(nombre: string) {
    this.empezar();
    const actual = this.de(nombre).hacia;
    for (const b of this.bloques.values())
      if (b.id !== actual && !b.liberado) this.soltar(b);
    return "Los elementos viejos terminan su vida y su bloque vuelve al sistema.";
  }

  imprimir(texto: string) {
    this.empezar();
    this.salida.push(texto);
    return `Se imprime «${texto}».`;
  }

  finDePrograma() {
    this.empezar();
    const estaticas = [...this.cosas.values()].filter(
      (c) => c.sitio === "estatica",
    );
    for (const c of estaticas.reverse()) this.morirCosa(c);
    return "Termina `main`: lo estático muere al revés de como nació.";
  }
}
