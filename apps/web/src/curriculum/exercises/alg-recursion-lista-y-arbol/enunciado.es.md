# Recursión sobre listas y árboles

Un programa de copias de seguridad recorre datos en forma de lista y en forma de árbol. Vas a escribir tres funciones recursivas. En cada una aplica los pasos del tema: escribe la frase de lo que devuelve, busca la entrada más pequeña e imagina que la llamada menor ya funciona.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`. Las tres funciones deben llamarse a sí mismas, sin bucles y sin variables fuera de la llamada.

**`suma(a: &[i64], i: usize) -> i64`** devuelve la suma de los valores desde `a[i]` hasta el final. Con `i == a.len()` no quedan valores.

**`mayor(a: &[i64], i: usize) -> i64`** devuelve el mayor valor desde `a[i]` hasta el final. Siempre se llama con `i < a.len()`. Cuidado con el caso base: los valores pueden ser todos negativos, así que un caso base constante como 0 da un resultado falso.

**`altura(arbol: &Arbol) -> i64`** devuelve la altura en niveles. Un árbol vacío tiene altura 0 y un nodo solo tiene altura 1. El tipo ya está escrito:

```rust
pub enum Arbol {
    Vacio,
    Nodo(Box<Arbol>, Box<Arbol>),
}
```

## Ejemplos

| Llamada | Resultado | Por qué |
|---|---|---|
| `suma(&[4, 7, 2], 0)` | 13 | 4 + 7 + 2 |
| `suma(&[4, 7, 2], 1)` | 9 | 7 + 2 |
| `suma(&[4, 7, 2], 3)` | 0 | no quedan valores |
| `mayor(&[-4, -7], 0)` | -4 | el caso base no puede ser 0 |
| `mayor(&[3, 9, 2], 2)` | 2 | solo mira desde la posición 2 |
| altura del árbol vacío | 0 | caso base |
| altura de un nodo solo | 1 | sus dos hijos están vacíos |

## Cómo se comprueba

Una operación por línea y una línea de respuesta:

- `suma i v₀ v₁ …` responde la suma desde `i`;
- `mayor i v₀ v₁ …` responde el mayor desde `i`;
- `altura t` responde la altura. `t` es el árbol en preorden, con `.` para el vacío y `n` para un nodo, seguido de su izquierdo y su derecho. `.` es el árbol vacío, `n..` es un nodo solo y `nn...` es una raíz con un hijo a la izquierda.

Los arrays tienen hasta 200 valores y caben en `i64`. Los árboles pueden estar muy desequilibrados: una rama de 150 nodos es un caso de prueba normal.

Si falla, vuelve a la sección «Confiar en el caso menor, y cuánto cuesta» del tema.
