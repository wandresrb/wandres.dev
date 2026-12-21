local function medir(n, longitud)
  local base = string.rep("a", longitud)
  collectgarbage()
  local m0, t0 = collectgarbage("count"), os.clock()
  for _ = 1, n do
    local _ = base:sub(1, longitud)    -- fabrica una cadena de ese tamano
  end
  return os.clock() - t0, collectgarbage("count") - m0
end

print(medir(1000000, 30))              -- lado corto: se interna
print(medir(1000000, 50))              -- lado largo: objeto nuevo cada vez
