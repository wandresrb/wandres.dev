// datos: leer con query + createAsync, escribir con action
import { query, action, createAsync, useAction } from "@solidjs/router";

const getTareas = query(async () => {
  "use server";
  return db.tareas.findMany();          // corre solo en el servidor
}, "tareas");                           // clave de cache y dedup

const crearTarea = action(async (texto: string) => {
  "use server";
  await db.tareas.create({ texto });
  return revalidate(getTareas.key);     // refresca la query tras mutar
});

function Tareas() {
  const tareas = createAsync(() => getTareas());  // lectura reactiva y suspendible
  const agregar = useAction(crearTarea);
  return (
    <Suspense fallback={<Spinner />}>
      <For each={tareas()}>{(t) => <li>{t.texto}</li>}</For>
    </Suspense>
  );
}
