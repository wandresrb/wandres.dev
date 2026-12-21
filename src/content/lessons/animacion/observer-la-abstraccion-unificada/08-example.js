const obs = Observer.create({ /* ... */, id: "navegacion" });

// Apagar temporalmente mientras hay un modal abierto
modal.addEventListener("open", () => obs.disable());
modal.addEventListener("close", () => obs.enable());

// Destruir al desmontar
componente.addEventListener("destroy", () => obs.kill());
