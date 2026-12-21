// PELIGROSO: compara solo por id, ignorando el resto
const usuario = senal(null, { iguales: (a, b) => a?.id === b?.id });

usuario.set({ id: 1, nombre: 'Ana' });
usuario.set({ id: 1, nombre: 'Ana Maria' });   // NO propaga: mismo id
// La interfaz sigue mostrando 'Ana'. Sin error.
