function computado<T>(calcular: () => T) {
  let cache: T;
  let sucio = true;                 // hay que recalcular en la proxima lectura
  const dependientes = new Set<Efecto>();

  const leer = (): T => {
    if (activo) dependientes.add(activo);   // soy leido: registro a mi consumidor
    if (sucio) {
      cache = calcular();           // recomputo solo si estoy sucio
      sucio = false;
    }
    return cache;
  };

  // cuando una fuente cambia, me marco sucio y aviso hacia abajo
  const invalidar: Efecto = () => {
    if (sucio) return;              // ya estaba sucio: no repito el aviso
    sucio = true;
    for (const d of dependientes) d();
  };

  return { leer, invalidar };
}
