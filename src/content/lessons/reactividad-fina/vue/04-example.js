const estado = reactive({ a: 1, b: { c: 2 } });
estado.b.c = 3;                // fuente de la propiedad c del objeto anidado
