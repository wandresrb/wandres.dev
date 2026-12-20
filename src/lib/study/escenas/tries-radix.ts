import { Nodo, Trie } from "./tries";

const comun = (a: string, b: string) => {
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  return k;
};

export class TrieRadix extends Trie {
  letras = 0;

  compactar() {
    this.curso = this.nuevoCurso("compactar", "");
    const ir = (p: Nodo) => {
      for (const h of p.enOrden()) {
        const clave = h.tramo[0]!;
        let m = h;
        const fundidos: Nodo[] = [];
        while (!m.fin && m.hijos.size === 1) {
          const [c] = m.hijos.values();
          c!.tramo = m.tramo + c!.tramo;
          c!.padre = p;
          fundidos.push(m);
          m = c!;
        }
        if (fundidos.length) {
          p.hijos.set(clave, m);
          this.curso.cursor = m;
          this.anotar(
            "funde",
            `${fundidos.length + 1} nodos en fila, cada uno con un solo hijo y sin marca: se funden en «${m.tramo}».`,
          );
        }
        ir(m);
      }
    };
    ir(this.raiz);
  }

  override insertar(palabra: string) {
    this.curso = this.nuevoCurso("insertar", palabra);
    this.anotar("inicio", `Insertar «${palabra}» en el trie compacto.`);
    let n = this.raiz;
    let i = 0;
    while (i < palabra.length) {
      const h = n.hijos.get(palabra[i]!);
      const resto = palabra.slice(i);
      if (!h) {
        const nuevo = this.crearNodo(resto, n);
        nuevo.fin = true;
        n.hijos.set(resto[0]!, nuevo);
        this.curso.nuevos++;
        this.curso.cursor = nuevo;
        this.curso.camino.push(nuevo);
        this.curso.leidas = palabra.length;
        this.anotar(
          "crea",
          `Nada sigue con «${resto}»: nace una rama con ese tramo y su marca.`,
        );
        return this.curso.nuevos;
      }
      const k = comun(h.tramo, resto);
      if (k < h.tramo.length) {
        const medio = this.crearNodo(h.tramo.slice(0, k), n);
        h.tramo = h.tramo.slice(k);
        h.padre = medio;
        medio.hijos.set(h.tramo[0]!, h);
        n.hijos.set(palabra[i]!, medio);
        this.curso.nuevos++;
        this.curso.cursor = medio;
        this.curso.camino.push(medio);
        i += k;
        this.curso.leidas = i;
        this.anotar(
          "parte",
          `«${medio.tramo}» sí coincide y «${h.tramo}» no: el tramo se parte aquí.`,
        );
        n = medio;
      } else {
        i += k;
        this.curso.leidas = i;
        this.curso.cursor = h;
        this.curso.camino.push(h);
        this.anotar(
          "baja",
          `El tramo «${h.tramo}» coincide entero: lo sigues.`,
        );
        n = h;
      }
    }
    n.fin = true;
    this.anotar("marca", `Fin de «${palabra}»: pones la marca.`);
    return this.curso.nuevos;
  }

  override contiene(palabra: string) {
    this.letras = 0;
    let n = this.raiz;
    let i = 0;
    while (i < palabra.length) {
      const h = n.hijos.get(palabra[i]!);
      if (!h) return false;
      const k = comun(h.tramo, palabra.slice(i));
      this.letras += k;
      if (k < h.tramo.length) return false;
      i += k;
      n = h;
    }
    return n.fin;
  }
}

export function planoCon(palabras: readonly string[]) {
  const t = new TrieRadix();
  for (const p of palabras) Trie.prototype.insertar.call(t, p);
  return t;
}

export function radixCon(palabras: readonly string[]) {
  const t = new TrieRadix();
  for (const p of palabras) t.insertar(p);
  return t;
}
