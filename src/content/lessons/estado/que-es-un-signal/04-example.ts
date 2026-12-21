function signalObjeto<T>(inicial: T) {
  let valor = inicial;
  const dependientes = new Set<Efecto>();
  return {
    get value(): T {
      if (activo) dependientes.add(activo);   // leer registra
      return valor;
    },
    set value(siguiente: T) {
      if (Object.is(valor, siguiente)) return;
      valor = siguiente;
      for (const efecto of dependientes) efecto();  // escribir notifica
    },
  };
}
