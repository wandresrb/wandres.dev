type Efecto = () => void;
let activo: Efecto | null = null;          // el lector en curso, si lo hay

function signal<T>(inicial: T) {
  let valor = inicial;
  const dependientes = new Set<Efecto>();

  const leer = (): T => {
    if (activo) dependientes.add(activo);  // anota a quien me esta leyendo
    return valor;
  };

  const escribir = (siguiente: T): void => {
    if (Object.is(valor, siguiente)) return;      // sin cambio real, sin ruido
    valor = siguiente;
    for (const efecto of dependientes) efecto();  // avisa a todos
  };

  return [leer, escribir] as const;
}
