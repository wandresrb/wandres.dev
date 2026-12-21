// setA(5): cascada ingenua, paso a paso
// b recomputa -> 10 (nuevo)
// d recomputa YA -> 10 + 11 = 21   <- GLITCH: mezcla b nuevo con c viejo
// c recomputa -> 15 (nuevo)
// d recomputa OTRA vez -> 10 + 15 = 25   <- por fin, el valor correcto
