const dlg = document.getElementById("dlg");
document.getElementById("abrir").addEventListener("click", () => dlg.showModal());

// Cierre al pulsar fuera del contenido: el propio dialog ocupa toda la pantalla,
// asi que un clic cuyo objetivo sea el dialog y no su contenido esta fuera.
dlg.addEventListener("click", (e) => {
  if (e.target === dlg) dlg.close();
});
