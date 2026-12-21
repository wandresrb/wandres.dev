createEffect(on(() => props.datos, (datos) => {
  grafico!.data.datasets[0].data = datos;
  grafico!.update("none");    // sin animacion para grandes volumenes
}));
