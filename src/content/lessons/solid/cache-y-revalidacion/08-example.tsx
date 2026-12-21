import { revalidate } from "@solidjs/router";

await revalidate(getProducto.keyFor(id)); // refresca un producto
await revalidate(getResenas.key);         // refresca toda una query
await revalidate();                        // refresca absolutamente todo
