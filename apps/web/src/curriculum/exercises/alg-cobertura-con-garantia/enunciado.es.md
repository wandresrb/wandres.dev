# Cobertura con garantía

Una red de routers necesita monitores: cada enlace debe tener un monitor en al menos uno de sus extremos. Encontrar el mínimo es NP-difícil, así que vas a escribir la 2-aproximación del tema. Tu programa no solo dará una cobertura: también entregará el número que demuestra que no es mala.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`cobertura(aristas: &[(u32, u32)]) -> (Vec<u32>, usize)`** recorre las aristas **en el orden dado**. Si ninguno de los dos extremos de una arista está aún en la cobertura, agrega los dos. Devuelve:

1. los vértices de la cobertura, en cualquier orden;
2. la **cota**: cuántas aristas eligió el algoritmo. Como esas aristas no comparten vértices, el óptimo es al menos ese número.

No uses otra regla, aunque dé coberturas más pequeñas: lo que se comprueba es este algoritmo, porque es el que tiene la garantía.

## Ejemplos

| Aristas, en orden | Cobertura | Cota | Por qué |
|---|---|---|---|
| 0-1, 1-2, 2-3 | 0, 1, 2, 3 | 2 | elige 0-1 y 2-3; 1-2 ya está cubierta |
| 0-1, 0-2, 0-3 | 0, 1 | 1 | solo 0-1 estaba libre |
| 1-2, 0-1, 2-3 | 1, 2 | 1 | 1-2 cubre las otras dos |
| sin aristas | ninguno | 0 | no hay nada que cubrir |

Fíjate en el segundo: el óptimo es 1 (el vértice 0) y el resultado es 2, justo el doble. El factor se alcanza.

## Casos borde

- Una arista puede repetirse, y la segunda vez ya está cubierta.
- Un lazo `v-v` tiene sus dos extremos iguales: si `v` no está, agrégalo una sola vez y cuenta la arista en la cota.
- Los números de vértice no son necesariamente seguidos.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Cobertura de vértices con factor 2» del tema.
