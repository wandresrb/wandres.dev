local Serializable = {
  guardar = function(self) return table.concat(self:campos(), ",") end,
  cargar  = function(self, cad) return self:asignar(cad) end,
}

local function mezclar(destino, ...)
  for _, origen in ipairs({ ... }) do
    for k, v in pairs(origen) do destino[k] = v end
  end
  return destino
end

mezclar(Coche, Serializable)
