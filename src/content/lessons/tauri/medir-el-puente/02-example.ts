// lib/puente.ts — el envoltorio que ya tenías, ahora contando
let cruces = 0;
const porComando = new Map<string, number>();

export async function llamar<T>(nombre: string, fn: () => Promise<T>): Promise<T> {
  cruces++;
  porComando.set(nombre, (porComando.get(nombre) ?? 0) + 1);
  return fn();
}

export function informe() {
  console.table([...porComando].sort((a, b) => b[1] - a[1]));
  console.log('total:', cruces);
}
