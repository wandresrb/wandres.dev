// import.meta.hot solo existe en desarrollo; en el build es undefined
if (import.meta.hot) {
  import.meta.hot.accept((nuevo) => {
    // aplica la nueva version sin recargar la pagina
    render(nuevo.estado);
  });
}
