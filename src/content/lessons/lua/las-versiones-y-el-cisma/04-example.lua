-- 5.1: cambiar el entorno era una operacion especial sobre una funcion
setfenv(f, entorno)

-- 5.2 en adelante: el entorno es una variable ordinaria, y nada mas
local _ENV = entorno
print = nil        -- esto escribe en entorno, no en el global real
