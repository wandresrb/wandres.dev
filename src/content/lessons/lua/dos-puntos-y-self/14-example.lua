local M = { texto = {} }

function M.texto:recortar(n)
  return self.contenido:sub(1, n)
end
-- equivale a: M.texto.recortar = function(self, n) ... end
