// La esencia del core, sin azucar: la maquina que este track te explico
let listenerActual: (() => void) | null = null;

function signal<T>(valor: T) {
  const observers = new Set<() => void>();
  const leer = () => {
    if (listenerActual) observers.add(listenerActual); // arista de grafo al leer
    return valor;
  };
  const escribir = (v: T) => {
    valor = v;
    for (const obs of [...observers]) obs();            // notifica al cambiar
  };
  return [leer, escribir] as const;
}

function efecto(fn: () => void) {
  const correr = () => { listenerActual = correr; fn(); listenerActual = null; };
  correr(); // al correr, cada signal leido lo registra: tracking automatico
}
