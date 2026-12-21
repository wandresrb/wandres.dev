// La misma conversacion vista desde los dos lados de la traduccion
const dentro = { ip: "192.168.1.34", puerto: 51872 };  // lo que asigna el sistema
const fuera  = { ip: "88.12.7.201",  puerto: 40311 };  // lo que fabrica el router

// La tabla del router es lo unico que une las dos vistas, y es efimera:
// clave -> [ip interna, puerto interno, destino, caducidad]
// Nadie dentro de la maquina puede leerla. Nadie fuera puede escribirla.
