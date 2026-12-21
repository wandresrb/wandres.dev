local function medir(constructor)
  collectgarbage("collect")
  collectgarbage("collect")            -- dos pasadas: finalizadores y ciclos
  local antes = collectgarbage("count")
  local objeto = constructor()
  collectgarbage("collect")
  local despues = collectgarbage("count")
  local bytes = (despues - antes) * 1024
  return bytes, objeto                 -- devolver el objeto lo mantiene vivo
end

local bytes, t = medir(function()
  local t = table.create(1000000)
  for i = 1, 1000000 do t[i] = i end
  return t
end)
print(string.format("%.1f MB, %.2f bytes por elemento",
                    bytes / 2^20, bytes / #t))
