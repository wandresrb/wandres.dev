import { getOwner, runWithOwner, onCleanup } from "solid-js";

const owner = getOwner();
let vivo = true;
onCleanup(() => (vivo = false));   // se apaga al desmontar

tarea().then((r) => {
  if (!vivo) return;               // no re-entres en un owner muerto
  runWithOwner(owner, () => aplicar(r));
});
