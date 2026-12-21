const nombre = () => estado.nombre;
efecto(() => pintar(nombre()));        // el acceso ocurre al llamar, dentro del efecto
