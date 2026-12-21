class Termostato extends EventTarget {
  #temp = 20;
  set(t: number) {
    this.#temp = t;
    this.dispatchEvent(new CustomEvent("cambio", { detail: t }));
  }
}

const termo = new Termostato();
const ac = new AbortController();

termo.addEventListener(
  "cambio",
  (e) => console.log("nueva temp", (e as CustomEvent<number>).detail),
  { signal: ac.signal }, // la baja se ata a este signal
);

termo.set(22);
ac.abort(); // cancela TODAS las suscripciones ligadas a este signal
