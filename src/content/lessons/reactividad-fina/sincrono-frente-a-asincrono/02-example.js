function escribirSincrono(fuente, valor) {
  fuente.valor = valor;
  lote(() => marcar(fuente, SUCIO));   // el lote vacia al cerrar, ahora mismo
}

pagina.set(2);
console.log(nodo.textContent);   // ya dice lo nuevo
