// Devuelve objeto sobre objeto -> se FUSIONA, no reemplaza
setEstado("usuario", (u) => ({ edad: u.edad + 1 }));
// nombre y demas claves sobreviven aunque no las menciones

// Devuelve array -> REEMPLAZA la referencia entera
setEstado("etiquetas", (e) => [...e, "nueva"]);
