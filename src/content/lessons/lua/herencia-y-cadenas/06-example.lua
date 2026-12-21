-- Trampa: super resuelto a través de self puede volver a la misma clase
function Perro:describir()
  return self.super.describir(self)   -- self.super se hereda: bucle potencial
end

-- Seguro: la referencia al padre es léxica, resuelta en tiempo de definición
local padre = Animal
function Perro:describir()
  return padre.describir(self)
end
