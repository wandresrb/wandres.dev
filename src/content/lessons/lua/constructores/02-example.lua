-- Forma de lista: solo el valor. Lua asigna 1, 2, 3... en orden
local a = { "rojo", "verde", "azul" }
-- equivale a: a[1]="rojo"; a[2]="verde"; a[3]="azul"

-- Forma de mapa: nombre = valor. La clave es la cadena con ese nombre
local b = { ancho = 80, alto = 24 }
-- equivale a: b["ancho"]=80; b["alto"]=24

-- Forma con corchetes: [expresion] = valor. La clave es cualquier valor
local k = "din" .. "amica"
local c = { [k] = 1, [10] = "diez", [true] = "si", [1.5] = "medio" }
