// Documento compartido: 'HOLA'
// Ana inserta 'X' en la posicion 0  -> su copia local queda 'XHOLA'
// Bruno borra el caracter 3 ('A')   -> su copia local queda 'HOL'

// Ana recibe la operacion de Bruno tal cual y la aplica sobre 'XHOLA'
aplicar({ tipo: 'borrar', pos: 3 }, 'XHOLA')  // -> 'XHOA'  borro la L

// Bruno recibe la de Ana tal cual y la aplica sobre 'HOL'
aplicar({ tipo: 'insertar', pos: 0, ch: 'X' }, 'HOL')  // -> 'XHOL'

// Resultado: 'XHOA' frente a 'XHOL'. Han divergido de forma permanente.
