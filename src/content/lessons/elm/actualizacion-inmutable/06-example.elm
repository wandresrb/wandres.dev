-- Encadenar transformaciones es seguro: cada paso recibe un valor estable
procesar : Usuario -> Usuario
procesar =
    cumplirAnios
        >> renombrarYDesactivar "anonimo"

-- Guardar la historia no requiere nada especial: son valores
type alias Historial =
    { actual : Modelo
    , anteriores : List Modelo
    }

registrar : Modelo -> Historial -> Historial
registrar nuevo h =
    { actual = nuevo
    , anteriores = h.actual :: h.anteriores
    }
