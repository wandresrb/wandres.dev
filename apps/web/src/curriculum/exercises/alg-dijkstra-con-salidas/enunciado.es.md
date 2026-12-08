# Escribe Dijkstra con borrado perezoso

Una ciudad te da su mapa de calles de un solo sentido, con los minutos de cada una. Quieres saber cuánto se tarda desde un cruce a todos los demás, por dónde ir y, para comprobar que el método es el del tema, todo lo que salió de la cola. Dos programas pueden dar las mismas distancias con métodos distintos: la lista de salidas es la huella del algoritmo.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn dijkstra(n: usize, aristas: &[(usize, usize, u64)], origen: usize) -> Resultado
```

Los vértices van de 0 a `n − 1`. Cada arista `(u, v, peso)` va de `u` a `v`, y su peso es 0 o más. Puede haber aristas repetidas y aristas de un vértice a sí mismo.

`Resultado` tiene tres campos:

- `distancias[v]`: la distancia desde `origen`, o `None` si `v` no se alcanza.
- `padres[v]`: de qué vértice llegó la mejor distancia, o `None` para el origen y para los inalcanzables.
- `salidas`: todo lo que salió de la cola, en orden. Cada `Salida` tiene `distancia`, `vertice` y `vigente`.

## Las reglas, que fijan una sola traza

1. La cola guarda pares `(distancia, vértice)` y saca primero la menor distancia; si empatan, el vértice menor. Puedes usar `BinaryHeap` con `std::cmp::Reverse`.
2. Se usa **borrado perezoso**: cada vez que una distancia mejora de forma **estricta**, se mete una entrada nueva. Una mejora nunca modifica las entradas que ya están en la cola.
3. Cuando una entrada `(x, u)` sale, siempre se anota en `salidas`. Es vigente si `x` es igual a `distancias[u]`, y vieja si no. Una entrada vieja no relaja nada.
4. Un camino de igual peso no cambia ni la distancia ni el padre.
5. Se arranca solo desde `origen`. Un vértice que no se alcanza queda en `None`.

## Ejemplo: el mapa del tema

Seis vértices, origen 0, aristas 0→1 (4), 0→2 (1), 2→1 (2), 1→3 (1), 2→3 (5), 3→4 (3).

| Campo | Resultado |
|---|---|
| `distancias` | `[0, 3, 1, 4, 7, None]` |
| `padres` | `[None, 2, 0, 1, 3, None]` |
| `salidas` | (0,0) vigente, (1,2) vigente, (3,1) vigente, (4,1) vieja, (4,3) vigente, (6,3) vieja, (7,4) vigente |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

## Casos que atrapan

- Una entrada vieja tratada como vigente: la lista `salidas` lo delata aunque las distancias coincidan.
- Un padre que solo se escribe la primera vez: las distancias están bien y el camino no.
- Un vértice aislado: no tiene distancia 0.
- Un grafo de un solo vértice: `salidas` es `0:0:v`.

Si falla, vuelve a la sección «La cola de prioridad dentro del algoritmo» del tema.
