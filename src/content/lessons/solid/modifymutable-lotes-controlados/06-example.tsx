import { modifyMutable, produce } from "solid-js/store";

const estado = createMutable({ items: [] as { id: number; hecho: boolean }[] });

modifyMutable(estado, produce((s) => {
  s.items.push({ id: 1, hecho: false });
  s.items.push({ id: 2, hecho: false });
  s.items[0].hecho = true;   // mutas hondo, con naturalidad
}));                          // todo propaga una vez
