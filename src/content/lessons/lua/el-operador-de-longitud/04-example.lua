-- Version en Lua del camino tres, para fijar la idea.
local function frontera_en_hash(t, i)   -- t[i] no es nil
  local j = i + 1
  while t[j] ~= nil do
    i = j
    if j > 2^30 then                    -- proteccion contra tablas monstruosas
      i = 1; while t[i] ~= nil do i = i + 1 end
      return i - 1
    end
    j = j * 2
  end
  while j - i > 1 do                    -- busqueda binaria: t[i] vive, t[j] no
    local m = (i + j) // 2
    if t[m] ~= nil then i = m else j = m end
  end
  return i
end
