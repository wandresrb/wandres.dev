# Una página y su imagen

Un navegador pide una página, lee qué imagen trae y pide la imagen. La segunda petición depende de la primera: no sabes qué imagen pedir hasta que llega la página. Vas a escribir esa espera como una `async fn`.

## Lo que ya está hecho

`src/sim.rs` simula un servidor. No lo cambies.

- `servidor.pedir(ruta)` devuelve un futuro que termina con `Some(Pagina)` o con `None` si la ruta no existe. Una `Pagina` tiene `texto: String` e `imagen: Option<String>`, la ruta de su imagen si trae una. Una imagen también se pide con `pedir`, y sus bytes son los de su `texto`.
- `servidor.anotar(ruta)` devuelve un futuro que anota una visita y termina con `()`.
- Cada futuro del servidor devuelve `Pending` unas cuantas veces antes de terminar, como una respuesta que tarda en llegar.
- `sim::ejecutar(futuro)` es el `block_on` de la clase: llama a `poll` hasta que el futuro termina y devuelve la salida y cuántas veces llamó.

## Lo que hay que escribir

Edita `pagina_con_imagen` en `src/lib.rs`:

1. Pide la página `ruta`. Si no existe, devuelve `None`.
2. Si la página trae imagen, pídela. Si la imagen no existe, cuenta 0 bytes.
3. Anota la visita con `servidor.anotar(ruta)`.
4. Devuelve `Some` con los bytes del texto de la página más los de la imagen. Los bytes de un `String` son su `len()`.

Cada espera es un `.await`. Con `?` puedes devolver `None` en cuanto `pedir` no encuentre la página, como con un `Result` en la unidad 5.

## Cómo se comprueba

Guarda, o corre `cargo test`. Los tests de `tests/public.rs` corren tu función con `sim::ejecutar` y miran tres cosas: los bytes, la bitácora del servidor, que dice qué se pidió y en qué orden, y cuántas veces hubo que llamar a `poll`. Si te sobra un `Pending` o te falta uno, el último test lo dice.

Si el compilador te avisa de un futuro sin usar, lee la nota: un futuro que nadie espera no hace nada.
