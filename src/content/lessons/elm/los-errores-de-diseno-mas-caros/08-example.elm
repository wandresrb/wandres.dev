-- Sintoma: la ceremonia crece con la profundidad.

actualizarTema modelo color =
    let
        usuario =
            modelo.usuario

        preferencias =
            usuario.preferencias

        tema =
            preferencias.tema
    in
    { modelo
        | usuario =
            { usuario
                | preferencias =
                    { preferencias | tema = { tema | acento = color } }
            }
    }

-- Salida: el subarbol expone sus propias operaciones.
-- En modulo Preferencias:
--   conAcento : Color -> Preferencias -> Preferencias

actualizarTema modelo color =
    { modelo | usuario = Usuario.mapPreferencias (Preferencias.conAcento color) modelo.usuario }
