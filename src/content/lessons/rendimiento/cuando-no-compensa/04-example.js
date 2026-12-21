// Un tamano de grupo defendible, no el numero de nucleos
const nucleos = navigator.hardwareConcurrency || 4;
const tam = Math.max(1, Math.min(nucleos - 1, 4));
