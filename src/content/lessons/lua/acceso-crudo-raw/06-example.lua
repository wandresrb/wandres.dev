-- MAL: el bucle está en la última línea
local t = setmetatable({}, {
  __newindex = function(tabla, k, v)
    print("asignando", k)
    tabla[k] = v          -- k sigue sin existir: vuelve a disparar __newindex
  end,
})

t.x = 1                   --> asignando x, asignando x, asignando x, ...
                          --> error: stack overflow
