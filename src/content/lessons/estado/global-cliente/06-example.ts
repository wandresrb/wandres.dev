import { atom, useAtom } from 'jotai';

const itemsAtom = atom<Item[]>([]);
const totalAtom = atom((get) => get(itemsAtom).length); // derivado, reactivo

function Contador() {
  const [total] = useAtom(totalAtom); // se recomputa solo si cambia itemsAtom
  return <span>{total}</span>;
}
