const repartidor = gsap.utils.distribute({ base: 0, amount: 100, from: 'center' });
const objetivos = gsap.utils.toArray('.celda');

// Calcular el valor de un elemento concreto sin animar nada.
const valor = repartidor(2, objetivos[2], objetivos);
