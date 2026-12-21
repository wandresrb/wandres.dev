local Buffer = {}
Buffer.__index = Buffer

function Buffer.nuevo()
  return setmetatable({ _piezas = {}, _longitud = 0 }, Buffer)
end

function Buffer:anadir(texto)
  self._piezas[#self._piezas + 1] = texto
  self._longitud = self._longitud + #texto
  return self
end

function Buffer:longitud() return self._longitud end
