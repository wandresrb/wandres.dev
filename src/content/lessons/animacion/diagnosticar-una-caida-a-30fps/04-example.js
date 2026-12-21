boton.addEventListener("click", async () => {
  panel.classList.add("abierto");     // la animacion arranca ya
  await new Promise((r) => requestAnimationFrame(r));
  await cederElHilo();
  rellenarContenido(panel);           // el trabajo caro, despues
});
