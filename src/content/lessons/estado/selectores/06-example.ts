// Zustand: useShallow evita el re-render cuando el objeto derivado es equivalente
import { useShallow } from "zustand/react/shallow";
const datos = useStore(useShallow((s) => ({ nombre: s.nombre, email: s.email })));

// Jotai: un atomo derivado ES un selector con rastreo automatico de dependencias
const visiblesAtom = atom(
  (get) => get(itemsAtom).filter((i) => i.estado === get(filtroAtom))
);
