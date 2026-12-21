// El mismo estado, subiendo de peldano solo cuando el anterior deja de bastar.

// 1. useState: nace local, en un solo componente.
const [seleccion, setSeleccion] = useState<Id | null>(null);

// 2. Store ligero: una segunda pantalla necesita leer la seleccion.
const useSeleccion = create<Estado>((set) => ({
  seleccion: null,
  seleccionar: (id: Id) => set({ seleccion: id }),
}));

// 3. Maquina: la seleccion adquiere modos —editando, guardando, con conflicto—.
//    Ya no basta un valor: hay transiciones que deben ser imposibles.
