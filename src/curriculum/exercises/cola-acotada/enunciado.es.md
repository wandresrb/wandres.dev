# Una cola acotada

Escribe en `src/solution.hpp` una cola de enteros con capacidad fija, para compartir entre hilos.

- `poner(x)`: si está llena, espera a que haya sitio; luego añade `x` al final.
- `sacar()`: si está vacía, espera a que haya un valor; luego quita y devuelve el primero.
- `tam()`: cuántos valores hay.

Todo acceso a la cola va con el cerrojo tomado, también el de `tam`, y quien cambia la cola avisa a quien pueda estar esperando.

## Sin hilos de verdad

Una prueba con hilos reales da resultados distintos en cada corrida. Por eso `src/sim.hpp` trae un planificador de mentira, que es un solo hilo. `sim::Cerrojo` se usa como `std::mutex`, y sirve con `std::unique_lock` y `std::scoped_lock`. `sim::Condicion` se usa como `std::condition_variable`: tiene `wait(lk)`, `wait(lk, condicion)`, `notify_one()` y `notify_all()`. El dato va dentro de un `sim::Guardado`, al que se llega con `d_->`.

Los tests dejan preparados pasos de «otro hilo» que corren en dos puntos exactos:

- cuando alguien llama a `wait`: es lo que hace que una espera termine;
- cuando alguien suelta el cerrojo: es lo que deja ver un hueco entre dos secciones protegidas.

Y puede hacer que un `wait` vuelva sin que nadie haya avisado, como un despertar falso. Si nadie puede avanzar, la operación termina con `sim::Atascado`: un programa real se quedaría colgado. Por ejemplo, poner en una cola llena sin nadie que saque termina así en la solución correcta.

El planificador comprueba la lógica. No detecta carreras de datos reales: eso lo hace ThreadSanitizer, que se ve en el tema.

Edita `src/solution.hpp`. No cambies `src/sim.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
