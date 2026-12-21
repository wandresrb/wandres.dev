-- Argumento unico que es una tabla literal: los parentesis sobran
crear{ nombre = "mapa", ancho = 64, alto = 64 }
-- equivale a: crear({ nombre = "mapa", ancho = 64, alto = 64 })

-- Argumento unico que es una cadena literal: idem
require "socket"          -- equivale a require("socket")
print "hola"              -- equivale a print("hola")
local re = ("%d+"):rep(2) -- el parentesis es para el literal, no la llamada

-- Dos puntos: inserta el receptor como PRIMER argumento
local cuenta = { saldo = 100 }
function cuenta.ingresar(self, cantidad) self.saldo = self.saldo + cantidad end
cuenta:ingresar(50)         -- equivale a cuenta.ingresar(cuenta, 50)

-- Y en la declaracion, los dos puntos declaran self implicitamente
function cuenta:retirar(cantidad) self.saldo = self.saldo - cantidad end
-- equivale a: function cuenta.retirar(self, cantidad) ... end

-- La trampa clasica: mezclar las dos formas
local metodo = cuenta.ingresar
metodo(cuenta, 10)          -- correcto: self va explicito
-- metodo(10)               -- error: self valdria 10
