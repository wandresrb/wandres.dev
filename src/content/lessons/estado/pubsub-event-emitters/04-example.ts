type Eventos = { cambio: number; error: Error };

class Emisor<M> extends EventTarget {
  emitir<K extends string & keyof M>(tipo: K, detalle: M[K]) {
    this.dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
  }
  en<K extends string & keyof M>(tipo: K, fn: (d: M[K]) => void, o?: AddEventListenerOptions) {
    this.addEventListener(tipo, (e) => fn((e as CustomEvent<M[K]>).detail), o);
  }
}
