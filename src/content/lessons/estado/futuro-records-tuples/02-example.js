// Sintaxis PROPUESTA de Records and Tuples (no es JavaScript estandar aun)
const punto = #{ x: 1, y: 2 };        // record: objeto profundamente inmutable
const serie = #[1, 2, 3];             // tuple: array profundamente inmutable

#{ x: 1, y: 2 } === #{ x: 1, y: 2 };  // true  -> igualdad POR VALOR
punto.x = 9;                          // TypeError: es inmutable
const movido = #{ ...punto, x: 9 };   // version nueva, tambien inmutable
