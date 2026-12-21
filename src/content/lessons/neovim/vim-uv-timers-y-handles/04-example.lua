local uv = vim.uv

local t = uv.new_timer()          -- crea el handle, aún inactivo
t:start(1000, 0, function()       -- retardo 1000 ms, repetición 0 = un disparo
  print("una vez, un segundo después")
  t:stop()
  t:close()                       -- imprescindible: libera el handle
end)
