// La aritmetica se evalua antes que el infix:
val x = 1 shl 2 + 3        // es  1 shl (2 + 3)  ->  32, no 4 + 3

// El infix se evalua antes que el logico:
val y = p && q xor r       // es  p && (q xor r)
