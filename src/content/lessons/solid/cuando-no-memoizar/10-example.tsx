// Razón 1 en estado puro: caro + compartido -> memo
const filtrados = createMemo(() => productos().filter(coincide).sort(porPrecio));
// lo leen la lista, el contador de resultados y el resumen: un cálculo, tres lectores
