const estado = reactivo({ usuario: { nombre: 'Ana' }, contador: 0 });

efecto(() => pintar(estado.usuario.nombre));   // teje aristas con usuario y con nombre
estado.contador = 5;                            // no reejecuta: distinta propiedad
estado.usuario.nombre = 'Eva';                  // si reejecuta
