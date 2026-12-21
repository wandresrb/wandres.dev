const [mostrar, setMostrar] = createSignal(true);
const [detalle, setDetalle] = createSignal("hola");

createEffect(() => {
  if (mostrar()) {
    console.log(detalle());
  } else {
    console.log("oculto");
  }
});
