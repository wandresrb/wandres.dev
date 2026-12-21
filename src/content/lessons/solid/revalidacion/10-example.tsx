import { revalidate } from "@solidjs/router";

await revalidate(getUsuario.keyFor(id)); // refresca un usuario
await revalidate(getTodos.key);          // refresca toda una query
await revalidate();                       // refresca absolutamente todo
