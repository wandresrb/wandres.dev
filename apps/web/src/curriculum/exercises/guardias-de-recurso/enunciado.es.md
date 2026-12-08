# Guardias de recurso

`src/sistema.hpp` simula una API de C: `sistema::abrir()` devuelve un número de recurso y `sistema::cerrar(id)` lo devuelve. Lleva una bitácora: `a1` al abrir el recurso 1 y `c1` al cerrarlo. Si cierras dos veces lo mismo, la bitácora lo marca con `doble`.

Escribe en `src/solution.hpp`:

1. **`Recurso`:** abre en el constructor y cierra en el destructor. No se puede copiar.
2. **`trabajo(n, falla)`:** es recursiva. En cada nivel crea un `Recurso`; si `n == falla`, lanza `std::runtime_error`; si `n > 1`, sigue con `trabajo(n - 1, falla)`. No llames a `sistema::cerrar` aquí: de cerrar se encarga `Recurso`.
3. **`AlSalir`:** una guardia de alcance. Recibe un `std::function<void()>` y lo ejecuta al destruirse, salvo que antes se haya llamado a `cancelar()`.
4. **`retirar(saldo, monto, falla)`:** resta `monto` de `saldo`, y deja una `AlSalir` que devuelve el dinero. Si `falla` es verdadero, lanza. Si no, cancela la guardia.

Con `trabajo(3, 0)` la bitácora debe quedar `a1 a2 a3 c3 c2 c1`. Con `trabajo(3, 2)`, lanza en el segundo nivel y queda `a1 a2 c2 c1`.

No cambies `src/sistema.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
