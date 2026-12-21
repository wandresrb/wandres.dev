// Fuente
func doble(_ n: Int) -> Int { n + n }

// SIL canonico, simplificado y anotado
// sil hidden [ossa] @$s4Demo5dobleyS2iF : $@convention(thin) (Int) -> Int {
// bb0(%0 : $Int):                              // argumento de bloque, valor de objeto
//   %1 = struct_extract %0 : $Int, #Int._value  // saca el entero primitivo del struct
//   %2 = builtin "sadd_with_overflow_Int64"(%1, %1, ...) // suma con bandera
//   %3 = tuple_extract %2, 0                   // el resultado
//   %4 = tuple_extract %2, 1                   // hubo desbordamiento
//   cond_fail %4, "arithmetic overflow"        // la trampa que el fuente no muestra
//   %5 = struct $Int (%3)                      // vuelve a envolverse en Int
//   return %5 : $Int
// }
