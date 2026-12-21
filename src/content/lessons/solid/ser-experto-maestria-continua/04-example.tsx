// aislar la causa: si al envolver en untrack el sintoma cambia,
// esa lectura era la arista culpable
createEffect(on(
  () => props.id,                 // dependencia EXPLICITA: solo id lo dispara
  (id) => {
    const extra = untrack(() => props.datos); // leido sin suscribir
    cargar(id, extra);
  }
));
