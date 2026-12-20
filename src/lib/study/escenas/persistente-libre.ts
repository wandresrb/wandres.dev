import { Almacen, arbolDe, type Liberacion } from "./persistente";
import { fotoDe, lineas, type PasoP, type Tono } from "./persistente-foto";
import { CAMBIAR, CUENTAS, INSERTAR } from "./persistente-guiones";

export const MAX_VERSIONES = 5;
export const MAX_NODOS = 22;

const SOLTAR = [
  "función soltar(n):",
  "    n.cuenta ← n.cuenta − 1",
  "    si n.cuenta = 0: soltar a sus hijos y liberar n",
];

interface Version {
  numero: number;
  raiz: number;
}

export interface Resultado {
  pasos: PasoP[];
  aviso?: string;
  copiados?: number;
  liberados?: number;
  corrompidas?: number;
}

export class Laboratorio {
  private a = new Almacen();
  private versiones: Version[] = [];
  private actualNumero = 1;
  private proxima = 2;
  private malos = new Set<number>();

  constructor() {
    this.versiones.push({ numero: 1, raiz: arbolDe(this.a, CUENTAS) });
  }

  private get actual() {
    return this.versiones.find((v) => v.numero === this.actualNumero)!;
  }

  get etiquetas() {
    return this.versiones.map((v) => `v${v.numero}`);
  }

  get cuantas() {
    return this.versiones.length;
  }

  get vivos() {
    return this.a.vivos;
  }

  get maxCompartido() {
    const cuenta = new Map<number, number>();
    for (const v of this.versiones)
      for (const id of this.a.alcanzables(v.raiz))
        cuenta.set(id, (cuenta.get(id) ?? 0) + 1);
    return Math.max(0, ...cuenta.values());
  }

  private foto(foco: Iterable<number> = [], tono: Tono = "foco") {
    const tonos: Record<number, Tono> = {};
    for (const id of this.malos) if (this.a.existe(id)) tonos[id] = "mal";
    for (const id of foco) tonos[id] = tono;
    return fotoDe(this.a, {
      raices: this.versiones.map((v) => ({
        etiqueta: `v${v.numero}`,
        nodo: v.raiz,
        tono: v.numero === this.actualNumero ? "foco" : "normal",
      })),
      tonos,
      conVersiones: true,
      conRc: true,
    });
  }

  private datos(copiados?: number, liberados?: number) {
    return [
      { nombre: "actual", valor: `v${this.actualNumero}` },
      { nombre: "en memoria", valor: String(this.a.vivos) },
      copiados === undefined
        ? {
            nombre: "liberados",
            valor: String(liberados ?? 0),
            activa: liberados !== undefined,
          }
        : { nombre: "nuevos", valor: String(copiados), activa: true },
    ];
  }

  apertura(texto: string): PasoP {
    return {
      texto,
      foto: this.foto(),
      datos: this.datos(),
      codigo: lineas(CAMBIAR),
    };
  }

  private leer(clave: number) {
    return this.a.contenido(this.actual.raiz).find(([c]) => c === clave);
  }

  private nueva(raiz: number) {
    this.a.retener(raiz);
    const numero = this.proxima++;
    this.versiones.push({ numero, raiz });
    this.actualNumero = numero;
    return numero;
  }

  private sinSitio() {
    return this.versiones.length >= MAX_VERSIONES
      ? `Caben ${MAX_VERSIONES} versiones: suelta alguna antes.`
      : this.a.vivos >= MAX_NODOS
        ? "El escenario está lleno: suelta alguna versión."
        : undefined;
  }

  insertar(clave: number, valor: number): Resultado {
    const lleno = this.sinSitio();
    if (lleno) return { pasos: [], aviso: lleno };
    if (this.leer(clave))
      return { pasos: [], aviso: `La cuenta ${clave} ya está: usa Cambiar.` };
    const op = this.a.insertar(this.actual.raiz, clave, valor);
    const n = this.nueva(op.raiz);
    return {
      copiados: op.creados.length,
      pasos: [
        {
          texto: `v${n}: ${op.creados.length} nodos nuevos para llegar a la cuenta ${clave}. Todo lo demás se comparte.`,
          foto: this.foto(op.creados),
          datos: this.datos(op.creados.length),
          codigo: lineas(INSERTAR, 1),
        },
      ],
    };
  }

  cambiar(clave: number, valor: number): Resultado {
    const lleno = this.sinSitio();
    if (lleno) return { pasos: [], aviso: lleno };
    const hay = this.leer(clave);
    if (!hay)
      return {
        pasos: [],
        aviso: `La versión actual no tiene la cuenta ${clave}.`,
      };
    if (hay[1] === valor)
      return { pasos: [], aviso: `La cuenta ${clave} ya tiene ${valor}.` };
    const op = this.a.cambiar(this.actual.raiz, clave, valor);
    const n = this.nueva(op.raiz);
    return {
      copiados: op.creados.length,
      pasos: [
        {
          texto: `v${n}: la cuenta ${clave} pasa de ${hay[1]} a ${valor} con ${op.creados.length} nodos nuevos. La versión anterior conserva su ${hay[1]}.`,
          foto: this.foto(op.creados),
          datos: this.datos(op.creados.length),
          codigo: lineas(CAMBIAR, 1),
        },
      ],
    };
  }

  escribirEnSitio(clave: number, valor: number): Resultado {
    const hay = this.leer(clave);
    if (!hay)
      return {
        pasos: [],
        aviso: `La versión actual no tiene la cuenta ${clave}.`,
      };
    const id = this.a.escribirEnSitio(this.actual.raiz, clave, valor)!;
    this.malos.add(id);
    const otras = this.versiones.filter(
      (v) =>
        v.numero !== this.actualNumero && this.a.alcanzables(v.raiz).has(id),
    );
    return {
      corrompidas: otras.length,
      pasos: [
        {
          texto: otras.length
            ? `Escribiste en un nodo compartido: ${otras.map((v) => `v${v.numero}`).join(", ")} también ve ${valor}, y nadie lo pidió.`
            : `Escribiste en un nodo que solo usa v${this.actualNumero}. Esta vez no se nota, pero nada avisa de cuándo sí.`,
          foto: this.foto([id], "mal"),
          datos: this.datos(0),
          codigo: lineas(CAMBIAR),
        },
      ],
    };
  }

  soltar(etiqueta: string): Resultado {
    if (this.versiones.length === 1)
      return { pasos: [], aviso: "Queda una sola versión: guárdala." };
    const v = this.versiones.find((x) => `v${x.numero}` === etiqueta);
    if (!v) return { pasos: [], aviso: "Esa versión ya no existe." };
    const eventos: Liberacion[] = this.a.soltar(v.raiz);
    this.versiones = this.versiones.filter((x) => x !== v);
    if (this.actualNumero === v.numero)
      this.actualNumero = this.versiones.at(-1)!.numero;
    const libres = eventos.filter((e) => e.libre).length;
    const quedan = eventos.length - libres;
    return {
      liberados: libres,
      pasos: [
        {
          texto: `Soltaste ${etiqueta}: se liberaron ${libres} nodos${quedan ? ` y ${quedan} contadores bajaron sin llegar a 0` : ""}.`,
          foto: this.foto(),
          datos: this.datos(undefined, libres),
          codigo: lineas(SOLTAR, 2),
        },
      ],
    };
  }

  irA(etiqueta: string): Resultado {
    const v = this.versiones.find((x) => `v${x.numero}` === etiqueta);
    if (!v) return { pasos: [] };
    this.actualNumero = v.numero;
    return {
      pasos: [
        {
          texto: `Vuelves a ${etiqueta} sin crear ningún nodo. Lo próximo que cambies sale de aquí.`,
          foto: this.foto(this.a.alcanzables(v.raiz)),
          datos: this.datos(0),
          codigo: lineas(CAMBIAR),
        },
      ],
    };
  }
}
