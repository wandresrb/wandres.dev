import { revalidate } from "@solidjs/router";

// fuerza la recarga de una query; toda createAsync que la lea se actualiza
await revalidate(getUsuario.keyFor(props.id));
// o revalidate(getUsuario.key) para invalidar todas sus variantes
