let x = coleccion.obtener_sin_comprobar(3);      // no compila: deuda impaga
let y = unsafe { coleccion.obtener_sin_comprobar(3) }; // saldada: yo garantizo 3 < len
