// Dos verdades: cada vista guarda su propio contador. Se desincronizaran.
const barra = { sinLeer: 3 };
const titulo = { sinLeer: 5 }; // ya discrepan y nadie sabe cual es el bueno

// Una verdad: la lista es la fuente; todo lo demas deriva de ella.
const mensajes = [{ leido: false }, { leido: true }, { leido: false }];
const sinLeer = () => mensajes.filter((m) => !m.leido).length;
// la barra y el titulo llaman a sinLeer(): imposible que discrepen
