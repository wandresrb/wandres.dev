const [count, setCount] = createSignal(0);

createEffect(() => {
  console.log("reactivo:", count()); // se re-ejecuta con cada cambio
});

function alHacerClic() {
  console.log("inerte:", count());   // lee una vez, no re-suscribe
  setCount(count() + 1);
}
