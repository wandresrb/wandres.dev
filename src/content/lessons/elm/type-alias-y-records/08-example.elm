-- Produce un record NUEVO; el original no cambia
cumplirAnios : Usuario -> Usuario
cumplirAnios u =
    { u | edad = u.edad + 1 }

-- Varios campos a la vez, separados por comas
desactivarYRenombrar : String -> Usuario -> Usuario
desactivarYRenombrar nuevo u =
    { u | nombre = nuevo, activo = False }
