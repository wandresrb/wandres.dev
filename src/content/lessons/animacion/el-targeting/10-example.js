// En un componente Tarjeta que puede aparecer veinte veces en la pagina.
function animarEntrada() {
  gsap.from('.tarjeta__titulo', { y: 20, autoAlpha: 0, duration: 0.5 });
}
