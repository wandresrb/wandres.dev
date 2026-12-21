import { gsap } from './lib/gsap.js';

// 1. Version instalada.
console.log(gsap.version);

// 2. Un plugin registrado responde a su nombre de propiedad.
//    Si el plugin falta, esta llamada no dispara nada al hacer scroll.
console.log(typeof ScrollTrigger.getAll === 'function');
