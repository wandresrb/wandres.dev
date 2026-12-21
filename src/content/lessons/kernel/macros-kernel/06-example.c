ARRAY_SIZE(arr)          // número de elementos (seguro, del kernel)
min(a, b)  max(a, b)     // con chequeo de tipos, no como las macros ingenuas
min_t(int, a, b)         // forzando un tipo
BUILD_BUG_ON(cond)       // falla la COMPILACIÓN si cond es cierta (chequeo estático)
READ_ONCE(x) / WRITE_ONCE(x)  // accesos que el compilador no puede reordenar (nivel 18)
