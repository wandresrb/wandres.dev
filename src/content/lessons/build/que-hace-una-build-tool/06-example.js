// El modulo se auto-parchea sin recargar la pagina entera
if (import.meta.hot) {
  import.meta.hot.accept((nuevo) => aplicar(nuevo));
}
