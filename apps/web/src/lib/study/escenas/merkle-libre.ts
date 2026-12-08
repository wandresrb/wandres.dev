import {
  caminoDe,
  construir,
  corto,
  pruebaDe,
  raizDe,
  verificar,
} from "./merkle";
import { fotoDe, id, type PasoM, type Tono } from "./merkle-foto";
import { TROZOS } from "./merkle-guiones";
import { lineas } from "./persistente-foto";

const CODIGO = [
  "función verificar(trozo, hermanos, raiz):",
  "    h ← hash(trozo)",
  "    para cada hermano en hermanos:",
  "        h ← hash(h + hermano)",
  "    devolver h = raiz",
];

export class Bancada {
  trozos = [...TROZOS];
  publicada = raizDe(construir(TROZOS));
  elegido = 0;

  private get niveles() {
    return construir(this.trozos);
  }

  get raiz() {
    return raizDe(this.niveles);
  }

  get coincide() {
    return this.raiz === this.publicada;
  }

  private cierre(ruta: readonly { nivel: number; i: number }[] = []) {
    return fotoDe(this.trozos, this.niveles, {
      publicada: {
        hash: this.publicada,
        rotulo: "raíz publicada",
        tono: this.coincide ? "normal" : "mal",
      },
      tocables: true,
      tonos: Object.fromEntries(ruta.map((p) => [id(p), "foco" as Tono])),
      tonosTrozo: { [this.elegido]: "foco" },
    });
  }

  apertura(texto: string): PasoM {
    return {
      texto,
      foto: this.cierre(),
      datos: this.datos(),
      codigo: lineas(CODIGO),
    };
  }

  private datos() {
    return [
      { nombre: "trozo", valor: String(this.elegido + 1) },
      { nombre: "calculada", valor: this.raiz, activa: !this.coincide },
      { nombre: "publicada", valor: this.publicada },
    ];
  }

  elegir(i: number): PasoM {
    this.elegido = i;
    return this.apertura(`Elegiste el trozo ${i + 1}: ${this.trozos[i]}.`);
  }

  escribir(texto: string): PasoM[] {
    const i = this.elegido;
    const antes = this.trozos[i]!;
    const viejos = this.niveles;
    this.trozos[i] = texto;
    const nuevos = this.niveles;
    const ruta = caminoDe(8, i);
    return ruta.map((p, k) => {
      const hechas = ruta.slice(0, k + 1);
      const fin = k === ruta.length - 1;
      return {
        texto: fin
          ? this.coincide
            ? `La raíz vuelve a ${this.raiz}: coincide con la publicada, porque ${texto} deja el árbol igual que entonces.`
            : `${antes} pasó a ${texto} y la raíz a ${this.raiz}. No coincide con la publicada.`
          : `Sube: ${viejos[p.nivel]![p.i]} pasa a ${nuevos[p.nivel]![p.i]}.`,
        foto: fin ? this.cierre(hechas) : { ...this.cierre(hechas), marca: p },
        datos: this.datos(),
        codigo: lineas(CODIGO, 1),
      };
    });
  }

  publicar(): PasoM {
    this.publicada = this.raiz;
    return this.apertura(
      `Publicaste ${this.raiz}. Desde ahora, esta es la raíz de confianza.`,
    );
  }

  probar(falso: boolean) {
    const n = this.niveles;
    const buena = pruebaDe(n, this.elegido);
    const dada = buena.map((h, k) =>
      falso && k === 1 ? { ...h, hash: corto(`falso ${h.hash}`) } : h,
    );
    const v = verificar(this.trozos[this.elegido]!, dada);
    const ok = v.raiz === this.publicada;
    const pasos: PasoM[] = dada.map((_, k) => ({
      texto: `hash(${v.subidas[k]!.izq} + ${v.subidas[k]!.der}) = ${v.subidas[k]!.resultado}.`,
      foto: {
        ...this.cierre(buena.slice(0, k + 1)),
        marca: caminoDe(8, this.elegido)[k + 1]!,
      },
      datos: [
        { nombre: "hermanos usados", valor: `${k + 1} de 3`, activa: true },
        { nombre: "calculado", valor: v.subidas[k]!.resultado },
      ],
      codigo: lineas(CODIGO, 3),
    }));
    pasos.push({
      texto: ok
        ? `Calculaste ${v.raiz}: coincide con la publicada. El trozo está en el árbol.`
        : `Calculaste ${v.raiz}, pero la publicada es ${this.publicada}. La prueba se rechaza.`,
      foto: this.cierre(buena),
      datos: [
        { nombre: "calculada", valor: v.raiz, activa: true },
        { nombre: "publicada", valor: this.publicada },
      ],
      codigo: lineas(CODIGO, 4),
    });
    return { pasos, ok };
  }
}
