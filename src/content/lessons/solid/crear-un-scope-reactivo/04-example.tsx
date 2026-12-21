createRoot((dispose) => {
  const [n] = createSignal(0);
  console.log(n());        // lectura NO rastreada: no suscribe a nada
  createEffect(() => n()); // aqui SI: el efecto es quien rastrea
  dispose();
});
