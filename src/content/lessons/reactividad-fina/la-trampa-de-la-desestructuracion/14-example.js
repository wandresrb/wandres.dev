function mostrar(estado) { pintar(estado.nombre); }   // el acceso ocurre dentro del efecto
efecto(() => mostrar(estado));
