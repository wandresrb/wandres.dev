// Por posición y campo
setEstado("items", 1, "hecha", true);

// Añadir al final: escribe en el índice igual a la longitud actual
setEstado("items", estado.items.length, { id: 3, texto: "c", hecha: false });

// Varios índices a la vez
setEstado("items", [0, 1], "hecha", true);

// Por predicado: selecciona qué elementos y escribe su campo
setEstado("items", (t) => !t.hecha, "hecha", true);

// Sobre el array entero, con un actualizador que produce referencia nueva
setEstado("items", (arr) => arr.filter((t) => t.id !== 1));
