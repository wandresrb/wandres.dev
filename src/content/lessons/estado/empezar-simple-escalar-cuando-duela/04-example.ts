// La frontera estable: los consumidores no saben que hay detras.
export function useSeleccion() {
  const [id, setId] = useState<Id | null>(null);   // hoy: useState local
  return { id, seleccionar: setId };
}
// Manana, si varias vistas lo necesitan, cambias solo el cuerpo por un store;
// los componentes que llaman a useSeleccion no se enteran del cambio.
