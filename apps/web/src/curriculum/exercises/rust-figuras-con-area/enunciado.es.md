# Figuras con un trait Area, en estático y en dinámico

Un taller de carpintería recibe los pedidos como texto, una figura por línea:

```text
rectangulo 3 4
circulo 1
triangulo 3 4 5
```

Quieren saber cuánta madera lleva cada pedido y cuál es la pieza más grande. Vas a escribirlo con un trait, `Area`, y lo vas a usar de las dos formas de la clase: con un genérico, cuando todas las figuras son del mismo tipo, y con `dyn`, cuando el tipo lo decide el texto que llega.

## Lo que hay que escribir

Edita `src/lib.rs`. El trait y las tres figuras ya están declarados, y cada función tiene su firma con un `todo!()`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`impl Area for …`**, para las tres figuras:

- `Circulo`: π·r². π está en `std::f64::consts::PI`.
- `Rectangulo`: ancho por alto.
- `Triangulo`, con sus tres lados `a`, `b` y `c`: usa la fórmula de Herón. Con `s = (a + b + c) / 2`, el área es la raíz cuadrada de `s·(s−a)·(s−b)·(s−c)`. La raíz de un `f64` es `.sqrt()`.

**`area_total<T: Area>(figuras: &[T]) -> f64`** suma las áreas de una lista de figuras **del mismo tipo**. Es la versión estática: el compilador genera una copia por cada tipo con que la llamas.

**`area_mixta(figuras: &[Box<dyn Area>]) -> f64`** suma las áreas de una lista que mezcla tipos. Es la versión dinámica: cada `f.area()` pasa por la tabla del tipo de `f`.

**`leer(linea: &str) -> Result<Box<dyn Area>, String>`** convierte una línea del pedido en una figura. La línea es el nombre y sus medidas, separados por espacios: `circulo r`, `rectangulo ancho alto` o `triangulo a b c`. Puede traer espacios de más al principio, al final o entre las partes. Devuelve `Err` con un mensaje que explique el problema si:

- el nombre no es una de las tres figuras, o la línea está vacía;
- faltan o sobran medidas;
- una medida no es un número, o no es mayor que cero;
- los tres lados no cierran un triángulo: cada lado tiene que ser menor que la suma de los otros dos.

**`la_mayor(figuras: &[Box<dyn Area>]) -> Option<usize>`** devuelve la posición de la figura de mayor área. Si hay empate, gana la que aparece primero. Si la lista está vacía, `None`.

Herramientas que ya conoces y te sirven en `leer`: `linea.split_whitespace()` separa la línea en partes, y cada `.next()` te da la siguiente como `Option<&str>`. `"2.5".parse::<f64>()` devuelve un `Result`, que abres con `match` como en la unidad 5.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `Triangulo { a: 3.0, b: 4.0, c: 5.0 }.area()` | `6.0` |
| `area_total(&[Circulo { radio: 1.0 }, Circulo { radio: 2.0 }])` | `15.71` (redondeado) |
| `leer("rectangulo 3 4")` | un `Box` con un rectángulo de área `12.0` |
| `leer("hexagono 2")` | `Err(…)` |
| `leer("triangulo 1 1 5")` | `Err(…)` |
| `area_mixta` de `rectangulo 3 4`, `circulo 1` y `triangulo 3 4 5` | `21.14` (redondeado) |
| `la_mayor` de `circulo 1`, `rectangulo 3 4`, `circulo 2` | `Some(2)` |

## Casos que suelen fallar

- `leer` no puede devolver `impl Area`: cada brazo del `match` construye un tipo distinto, y el tipo depende del texto. Por eso devuelve un `Box<dyn Area>`.
- Con lados que no cierran un triángulo, Herón saca la raíz de un número negativo y da `NaN`. Hay que rechazarlos antes.
- En `la_mayor`, comparar con `>=` en vez de `>` hace ganar a la última del empate.
- `area_total` no acepta una lista mezclada: eso no compila. Para eso está `area_mixta`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones y comparan las áreas redondeadas a dos decimales. Hay un grupo por concepto: las áreas (`rust_traits`), la suma estática (`rust_genericos`) y lo que pasa por `dyn` (`rust_dyn_trait`).

Si falla un grupo, vuelve a esa parte de la clase «Genéricos y dyn».
