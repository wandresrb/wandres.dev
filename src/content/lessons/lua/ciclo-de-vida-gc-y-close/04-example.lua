local function abrirRecurso(nombre)
  local r = { nombre = nombre, abierto = true }
  return setmetatable(r, {
    __close = function(self, err)      -- err es el error o nil si no lo hubo
      self.abierto = false
      print("cierro", self.nombre, err and "por error" or "con normalidad")
    end,
  })
end

local function trabajar(fallar)
  local a <close> = abrirRecurso("A")
  local b <close> = abrirRecurso("B")  -- se cierra ANTES que A
  if fallar then error("algo se torcio") end
  return "ok"
end

print(pcall(trabajar, false))          -- cierra B, cierra A, luego devuelve ok
print(pcall(trabajar, true))           -- cierra B por error, cierra A por error
