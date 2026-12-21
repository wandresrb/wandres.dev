-- El perfil regulado: la norma cambia y el compilador escribe el plan de trabajo
type Cobertura
    = Basica
    | Ampliada { franquicia : Centimos }
    | Total { franquicia : Centimos, asistencia : Asistencia }
    | Reducida { limite : Centimos }   -- la norma introduce esta

-- Ningun calculo, ninguna pantalla y ningun informe compila
-- hasta que alguien decida que hacer con la variante nueva.
-- La lista de errores es la lista de cosas por revisar, y esta completa.
