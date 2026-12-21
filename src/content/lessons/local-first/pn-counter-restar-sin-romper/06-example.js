// Comprobacion: dos replicas restan sin conexion y ninguna resta se pierde
let x = decrementarPN(incrementarPN(crearPN(), "ana", 10), "ana", 3); // ana ve 7
let y = decrementarPN(incrementarPN(crearPN(), "ben", 4), "ben", 1);  // ben ve 3

const unido = fusionarPN(x, y);
valorPN(unido);                                    // 10
valorPN(fusionarPN(fusionarPN(unido, x), y));      // 10, reentregas incluidas
