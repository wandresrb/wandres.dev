import { children, createEffect } from "solid-js";

const resueltos = children(() => props.children);

createEffect(() => {
  const lista = resueltos.toArray();
  console.log("cantidad:", lista.length);
  console.log("tipos:", lista.map((n) => typeof n));
});
