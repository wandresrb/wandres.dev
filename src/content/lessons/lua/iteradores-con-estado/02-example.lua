local function elementos(t)
  local i = 0                 -- la historia vive aqui
  return function()           -- el bucle llamara a esta con dos nil
    i = i + 1
    if t[i] ~= nil then return i, t[i] end
  end
end

for i, v in elementos({ "a", "b", "c" }) do print(i, v) end
