-- Perfectamente correcto: una expresión, una asignación de memoria
local linea = nombre .. ": " .. valor .. " (" .. unidad .. ")"

-- Igual de correcto y más legible cuando hay formato de por medio
local linea2 = string.format("%s: %s (%s)", nombre, valor, unidad)
