local function contar(...)
  print(select("#", ...))     -- cuenta real, incluidos los nil
  local t = table.pack(...)
  print(t.n)                  -- misma cuenta, guardada en el campo n
  print(#t)                   -- no fiable si hay nil intermedios
end

contar(1, nil, 3)             --> 3    3    y un tercer numero imprevisible
