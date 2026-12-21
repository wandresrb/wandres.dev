-- Tu no escribes esto; es el esqueleto conceptual de lo que hace el runtime
-- estadoActual es la UNICA variable mutable, y vive en el runtime, no en tu codigo
procesar mensaje =
    let
        nuevoModelo =
            update mensaje estadoActual
    in
    guardar nuevoModelo
    pintar (view nuevoModelo)
