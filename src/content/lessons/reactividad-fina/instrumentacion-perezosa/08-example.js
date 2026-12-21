// Esquema del modelo de Solid, simplificado
const [estado, actualizar] = crearAlmacen({ usuario: { nombre: 'Ana' } });

estado.usuario.nombre;                       // lectura, teje la arista
actualizar('usuario', 'nombre', 'Eva');      // escritura por camino explicito
