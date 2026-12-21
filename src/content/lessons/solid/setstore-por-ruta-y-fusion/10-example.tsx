const [estado, setEstado] = createStore({
  editor: { fuente: "mono", tema: { fondo: "negro", texto: "blanco" } },
});

// PELIGRO: tema anidado reemplaza entero, texto desaparece
setEstado("editor", { tema: { fondo: "gris" } });
// editor.tema es ahora { fondo: "gris" } -> texto se perdio

// BIEN: alarga la ruta hasta la hoja profunda
setEstado("editor", "tema", "fondo", "gris"); // texto intacto
