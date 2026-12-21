local mensaje = "primera linea\
segunda linea"                    -- contiene un salto de linea real

local sql = "SELECT id, nombre \z
             FROM usuarios \z
             WHERE activo = 1"    -- una sola linea sin espacios sobrantes
