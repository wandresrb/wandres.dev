struct Autoref<'a> {
    dato: String,
    vista: &'a str,   // 'a viene de fuera; no puede ser el propio dato
}
// Y aunque lo declares, construirlo es imposible en seguro:
// necesitarias prestar `dato` a `vista` DENTRO del mismo constructor,
// creando un prestamo que dura tanto como el valor que lo contiene.
