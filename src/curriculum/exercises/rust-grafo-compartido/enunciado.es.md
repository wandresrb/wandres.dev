# Un grafo con nodos compartidos

Un grafo dirigido llega como texto, una línea por nodo:

```text
a -> b, c
b -> c
c -> a
d ->
```

Cada línea dice de qué nodo salen aristas y hacia cuáles. Un nodo que solo aparece a la derecha también existe. Una línea sin `->` se ignora.

El `Grafo` es el **dueño** de sus nodos: los guarda en `nodos: Vec<Rc<Nodo>>`. Un nodo puede ser vecino de muchos otros, y el grafo puede tener ciclos, como `a → b → c → a`.

## Lo que hay que escribir

Edita `src/lib.rs`. Agrega a `Nodo` lo que necesite para recordar a sus vecinos, y escribe:

- **`Nodo::vecinos(&self) -> Vec<String>`**: los nombres de los vecinos que todavía existen, en el orden en que se conectaron.
- **`Grafo::desde_texto(texto: &str) -> Grafo`**: lee el texto de arriba.
- **`Grafo::conectar(&self, de: &str, a: &str)`**: agrega la arista `de → a`. Recibe `&self`. Si alguno de los dos no existe, no hace nada, y no repite una arista que ya está.
- **`Grafo::quitar(&mut self, nombre: &str)`**: saca el nodo del grafo. Las aristas que llegaban a él desaparecen con él.
- **`Grafo::alcanzables(&self, desde: &str) -> Vec<String>`**: los nodos a los que se llega desde `desde` siguiendo una o más aristas, sin contar `desde`, en orden alfabético. Si `desde` no existe, la lista está vacía.

`agregar` y `nodo` ya están escritas.

## Ejemplos

| Grafo | Llamada | Resultado |
|---|---|---|
| `a -> b` · `b -> c` · `c -> a` · `d -> a` | `alcanzables("a")` | `["b", "c"]` |
| el mismo | `alcanzables("d")` | `["a", "b", "c"]` |
| `a -> b, d` · `b -> c` · `d -> c` | `quitar("b")` y `alcanzables("a")` | `["c", "d"]` |

## Lo que comprueban los tests

- Mientras el grafo existe, cada nodo tiene exactamente un dueño fuerte: el grafo. `nodo` devuelve otro `Rc`, así que el test ve 2.
- Al soltar el grafo, todos sus nodos se liberan, también los que forman un ciclo.
- Después de `quitar("b")`, el nodo `b` ya no existe, aunque otros nodos tuvieran una arista hacia él.
- Un anillo de 2000 nodos.

## Casos que suelen fallar

- Si las aristas son `Rc`, cada ciclo se mantiene vivo a sí mismo y el nodo quitado sigue alcanzable.
- Si una arista apunta a un nodo quitado, `upgrade` devuelve `None`. Un `unwrap` ahí entra en pánico.
- `conectar` revisa si la arista ya está y después la agrega. Si el préstamo de lectura sigue vivo cuando pides el de escritura, `RefCell` entra en pánico.

Si falla, vuelve al paso «Un puntero que no es dueño» de la clase.
