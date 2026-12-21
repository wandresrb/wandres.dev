document.addEventListener('astro:before-preparation', (event) => {
  // arranca la navegacion: aun no se ha cargado la pagina destino
});
document.addEventListener('astro:after-swap', () => {
  // el DOM nuevo ya esta, pero la transicion aun no ha terminado
});
document.addEventListener('astro:page-load', () => {
  // la pagina esta cargada y lista; tambien corre en la carga inicial
});
