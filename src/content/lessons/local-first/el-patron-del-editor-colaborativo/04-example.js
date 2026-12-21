// El patron de presencia, reducido a su esencia
awareness.setLocalStateField("user", { name: "Ada", color: "#89b4fa" });
awareness.on("change", () => pintarCursores(awareness.getStates()));

// Al cerrar, avisar en lugar de esperar al tiempo de espera
window.addEventListener("beforeunload", () => awareness.setLocalState(null));
