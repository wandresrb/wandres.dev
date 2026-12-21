local function memoizar(f)
  local cache = {}
  return setmetatable({ aciertos = 0, fallos = 0 }, {
    __call = function(self, x)         -- self es la tabla; x, el argumento real
      local v = cache[x]
      if v == nil then
        self.fallos = self.fallos + 1
        v = f(x)
        cache[x] = v
      else
        self.aciertos = self.aciertos + 1
      end
      return v
    end,
  })
end

local lento = memoizar(function(n) return n * n end)
print(lento(4), lento(4))              -- 16  16
print(lento.aciertos, lento.fallos)    -- 1  1
