let mascara = a > b;              // vec3<bool>
if (all(mascara)) { /* ... */ }   // all reduce a bool
if (any(mascara)) { /* ... */ }
let elegido = select(a, b, mascara);  // por componente, segun la mascara
