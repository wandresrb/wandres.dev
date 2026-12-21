unsigned u = UINT_MAX;
u + 1u;                 // 0, definido y garantizado

int s = INT_MAX;
s + 1;                  // comportamiento indefinido, no "un número negativo"

if (s + 1 < s) { }      // el compilador puede borrar esta rama por completo
