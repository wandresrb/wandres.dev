import { type Store } from "solid-js/store";

interface Linea { id: string; precio: number; cantidad: number }
interface Carrito { lineas: Linea[] }

// El estado es de solo lectura para el consumidor; las acciones lo mutan
type CarritoValor = [
  estado: Store<Carrito>,
  acciones: {
    agregar: (l: Linea) => void;
    vaciar: () => void;
  },
];

const CarritoContext = createContext<CarritoValor>();
