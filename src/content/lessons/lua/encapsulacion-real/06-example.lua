-- Mide en tu propia máquina antes de creer cualquier cifra
collectgarbage("collect")
local base = collectgarbage("count")
local guardados = {}
for i = 1, 100000 do guardados[i] = nuevo_buffer() end
collectgarbage("collect")
print((collectgarbage("count") - base) * 1024 / 100000, "bytes por objeto")
