// stores/carrito.ts
import { atom } from 'nanostores';

export const total = atom(0);

export function agregar() {
  total.set(total.get() + 1);
}
