// Array de primitivos: la posición es la identidad
setState("puntuaciones", reconcile(nuevas, { key: null }));

// Tupla de forma fija: cada ranura tiene un significado por su lugar
setState("rango", reconcile([min, max], { key: null }));
