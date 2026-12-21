import type { Enlace, Ficha, FotoFichas, Zona } from "./cpp-fichas";
import { Grabador, type Fallo, type PasoTraza } from "./cpp-traza";

export const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

export interface Capitulo {
  pasos: PasoTraza<FotoFichas>[];
  codigo: readonly string[];
}

export type Cambios = { [K in keyof Ficha]?: Ficha[K] | undefined };

export class Mesa {
  private zonas: { id: string; titulo: string; fichas: Ficha[] }[];
  enlaces: Enlace[] = [];
  salida: string[] | undefined;
  fallo: Fallo | undefined;
  readonly g = new Grabador<FotoFichas>(() => this.foto());

  constructor(zonas: readonly (readonly [string, string])[]) {
    this.zonas = zonas.map(([id, titulo]) => ({ id, titulo, fichas: [] }));
  }

  foto(): FotoFichas {
    const zonas: Zona[] = this.zonas.map((z) => ({
      ...z,
      fichas: z.fichas.map((f) => ({ ...f })),
    }));
    return {
      zonas,
      enlaces: this.enlaces.map((e) => ({ ...e })),
      ...(this.salida && { salida: [...this.salida] }),
      ...(this.fallo && { fallo: this.fallo }),
    };
  }

  private zona(id: string) {
    const z = this.zonas.find((x) => x.id === id);
    if (!z) throw new Error(`No hay zona ${id}`);
    return z;
  }

  private buscar(id: string) {
    for (const z of this.zonas) {
      const k = z.fichas.findIndex((f) => f.id === id);
      if (k >= 0) return { z, k };
    }
    throw new Error(`No hay ficha ${id}`);
  }

  poner(zona: string, ...fichas: readonly Ficha[]) {
    this.zona(zona).fichas.push(...fichas);
  }

  ficha(id: string) {
    const { z, k } = this.buscar(id);
    return z.fichas[k]!;
  }

  zonaDe(id: string) {
    return this.buscar(id).z.id;
  }

  esta(id: string) {
    return this.zonas.some((z) => z.fichas.some((f) => f.id === id));
  }

  marcar(id: string, cambios: Cambios) {
    const { z, k } = this.buscar(id);
    const f = { ...z.fichas[k]!, ...cambios };
    if (f.estado === undefined) delete f.estado;
    if (f.etiqueta === undefined) delete f.etiqueta;
    z.fichas[k] = f as Ficha;
  }

  mover(id: string, zona: string, cambios: Cambios = {}) {
    this.marcar(id, cambios);
    const { z, k } = this.buscar(id);
    const [f] = z.fichas.splice(k, 1);
    this.zona(zona).fichas.push(f!);
  }

  quitar(id: string) {
    const { z, k } = this.buscar(id);
    z.fichas.splice(k, 1);
  }

  enlazar(desde: string, hacia: string, roto = false) {
    this.enlaces.push({ desde, hacia, ...(roto && { roto }) });
  }

  capitulo(codigo: readonly string[]): Capitulo {
    return { pasos: this.g.pasos, codigo };
  }
}
