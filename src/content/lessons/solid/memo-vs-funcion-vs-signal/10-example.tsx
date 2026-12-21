// El efecto reordena el DOM solo cuando la clave de contenido cambia:
const clave = createMemo(() => visibles().map((i) => i.id).join(","));
createEffect(() => { clave(); reordenar(); });
