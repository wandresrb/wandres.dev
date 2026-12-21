for (const boton of document.querySelectorAll(".acordeon-boton")) {
  const panel = document.getElementById(boton.getAttribute("aria-controls"));
  panel.inert = true;

  boton.addEventListener("click", () => {
    const abierto = boton.getAttribute("aria-expanded") === "true";
    boton.setAttribute("aria-expanded", String(!abierto));
    panel.toggleAttribute("data-abierto", !abierto);
    panel.inert = abierto;
  });
}
