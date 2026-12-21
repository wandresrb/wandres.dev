import { computed } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';
import { total } from './carrito';

export const tema = persistentAtom('tema', 'claro');
export const vacio = computed(total, (n) => n === 0);
