// src/animaciones.ts
import type { TransitionDirectionalAnimations } from 'astro';

const comun = { duration: '0.3s', easing: 'ease-out', fillMode: 'both' };

export const zoom: TransitionDirectionalAnimations = {
  forwards: {
    old: { name: 'zoom-salir', ...comun },
    new: { name: 'zoom-entrar', ...comun },
  },
  backwards: {
    old: { name: 'zoom-salir', ...comun },
    new: { name: 'zoom-entrar', ...comun },
  },
};
