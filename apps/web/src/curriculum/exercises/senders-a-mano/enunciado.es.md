# Senders a mano

`std::execution` no está en los compiladores del perfil, así que vas a construir un núcleo pequeño en C++23, con valores `int` y errores `std::string`. `src/canales.hpp` trae `Resultado` y el concepto `Receptor`. `just` ya está escrito en `src/solution.hpp`, y es el ejemplo a seguir: un sender es un objeto con `connect(receptor)`, que devuelve un estado de operación con `start()`.

Escribe en `src/solution.hpp`:

1. **`just_error(e)` y `just_stopped()`:** al arrancar, terminan con `set_error(e)` y `set_stopped()`.
2. **`then(s, f)`:** si `s` entrega un valor, llama a `f` y entrega el resultado. Si `f` lanza una `std::exception`, termina con `set_error(e.what())`. Si `s` termina por otro canal, `f` no corre y ese final pasa sin cambios.
3. **`upon_error(s, f)`:** si `s` termina con error, llama a `f(error)` y entrega su valor por `set_value`. Si `f` lanza, se aplica lo mismo que en `then`. Los otros dos canales pasan sin cambios.
4. **`let_value(s, f)`:** si `s` entrega un valor, `f` devuelve un sender, que se conecta al receptor y se arranca. Los otros dos canales pasan sin cambios.
5. **`sync_wait(s)`:** conecta `s` a un receptor que llena un `Resultado`, arranca y lo devuelve.

Tres reglas, las mismas de la clase:

- **Nada corre antes de `start`.** Ni al crear un sender ni en `connect`.
- **Exactamente un final.** Cada operación llama una sola vez a una sola función de su receptor.
- **Un sender es una descripción.** Se puede arrancar dos veces, y cada vez corre el trabajo entero.

Edita `src/solution.hpp`. No cambies `src/canales.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
