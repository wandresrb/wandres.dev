categoria = signal('libros');
// se resetea al cambiar de categoria, pero el usuario puede elegir otro
seleccionado = linkedSignal(() => primerProductoDe(this.categoria()));
