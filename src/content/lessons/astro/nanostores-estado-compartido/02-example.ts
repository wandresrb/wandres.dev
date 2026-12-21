// src/stores/carrito.ts
import { atom, computed } from 'nanostores';

export const items = atom<string[]>([]);
export const total = computed(items, (lista) => lista.length);

export function anadir(id: string) {
  items.set([...items.get(), id]);
}
