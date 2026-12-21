local registro = setmetatable({x = 1}, {
  __newindex = function(t, k, v)
    print("escritura nueva:", k, v)
    rawset(t, k, v)
  end,
})

registro.y = 2      --> escritura nueva:  y  2
registro.x = 99     -- silencio absoluto: x ya existía
registro.y = 3      -- silencio: rawset la creó en la primera línea
