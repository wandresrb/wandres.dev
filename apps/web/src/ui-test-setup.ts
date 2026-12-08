import { flush, getOwner } from "solid-js";

let profundidad = 0;

const alTerminar = <T>(accion: () => T): T => {
  profundidad++;
  try {
    return accion();
  } finally {
    profundidad--;
    if (profundidad === 0 && getOwner() === null) flush();
  }
};

const envolver = (proto: object, nombre: "dispatchEvent" | "click") => {
  const original = Object.getOwnPropertyDescriptor(proto, nombre)?.value;
  if (typeof original !== "function") return;
  Object.defineProperty(proto, nombre, {
    configurable: true,
    writable: true,
    value(this: unknown, ...args: unknown[]) {
      return alTerminar(() => original.apply(this, args));
    },
  });
};

for (const clase of [Node, Element, HTMLElement]) {
  const texto = Object.getOwnPropertyDescriptor(clase.prototype, "textContent");
  if (!texto?.set || !texto.get) continue;
  const { get, set } = texto;
  Object.defineProperty(clase.prototype, "textContent", {
    configurable: true,
    get,
    set(this: Node, valor: unknown) {
      set.call(this, typeof valor === "number" ? String(valor) : valor);
    },
  });
}

const prototipos = new Set<object>();
for (const nombre of Object.getOwnPropertyNames(globalThis)) {
  const clase = (globalThis as Record<string, unknown>)[nombre];
  if (typeof clase === "function" && clase.prototype)
    prototipos.add(clase.prototype as object);
}
for (const inicio of [Node.prototype, window, document]) {
  for (let p: object | null = inicio; p; p = Object.getPrototypeOf(p))
    prototipos.add(p);
}
for (const proto of prototipos) {
  envolver(proto, "dispatchEvent");
  envolver(proto, "click");
}
