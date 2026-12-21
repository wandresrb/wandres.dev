const { nombre, edad } = toRefs(estado);   // nombre es una ref, no una cadena
efecto(() => pintar(nombre.value));
