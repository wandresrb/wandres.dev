export const CarritoProvider: ParentComponent = (props) => {
  const [estado, setEstado] = createStore<EstadoCarrito>({ lineas: [] });

  const acciones = {
    agregar(l: Linea) {
      const i = estado.lineas.findIndex((x) => x.id === l.id);
      if (i >= 0) setEstado("lineas", i, "cantidad", (c) => c + l.cantidad);
      else setEstado("lineas", (ls) => [...ls, l]);
    },
    quitar(id: string) {
      setEstado("lineas", (ls) => ls.filter((x) => x.id !== id));
    },
    vaciar() {
      setEstado("lineas", []);
    },
  };

  return (
    <CarritoContext.Provider value={[estado, acciones]}>
      {props.children}
    </CarritoContext.Provider>
  );
};

export function useCarrito() {
  const ctx = useContext(CarritoContext);
  if (!ctx) throw new Error("useCarrito requiere un CarritoProvider");
  return ctx;
}
