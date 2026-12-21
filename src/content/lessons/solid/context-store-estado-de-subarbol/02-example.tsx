import { createContext, useContext, type ParentComponent } from "solid-js";
import { createStore, type Store } from "solid-js/store";

interface Linea { id: string; nombre: string; precio: number; cantidad: number }
interface EstadoCarrito { lineas: Linea[] }

type CarritoValor = [
  Store<EstadoCarrito>,
  {
    agregar: (l: Linea) => void;
    quitar: (id: string) => void;
    vaciar: () => void;
  },
];

const CarritoContext = createContext<CarritoValor>();
