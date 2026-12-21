-- 1. Array (o secuencia): claves enteras consecutivas desde 1
local dias = { "lunes", "martes", "miercoles" }

-- 2. Diccionario: claves de cadena, valores arbitrarios
local config = { ancho = 80, alto = 24, tema = "oscuro" }

-- 3. Objeto: datos y funciones que operan sobre esos datos
local contador = { n = 0 }
function contador:incr() self.n = self.n + 1 end

-- 4. Módulo: una tabla que se devuelve al final del archivo
local M = {}
function M.saluda(quien) return "hola " .. quien end
return M

-- 5. Conjunto: las claves son los elementos, el valor es solo un testigo
local vocales = { a = true, e = true, i = true, o = true, u = true }

-- 6. Espacio de nombres: el propio entorno global es una tabla
_G.print == print  --> true
