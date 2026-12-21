local puntos = {}                       -- puntos["@init.lua:42"] = true

local function locales(nivel)
  local t, i = {}, 1
  while true do
    local nombre, valor = debug.getlocal(nivel, i)
    if not nombre then break end
    if string.sub(nombre, 1, 1) ~= "(" then t[nombre] = valor end
    i = i + 1
  end
  return t
end

local function al_cambiar_de_linea(_, linea)
  local info = debug.getinfo(2, "S")
  if not (info and puntos[info.short_src .. ":" .. linea]) then return end

  local vars = locales(3)               -- 1 hook, 2 getinfo interno, 3 el codigo parado
  local entorno = setmetatable(vars, { __index = _G })
  io.write("parado en ", info.short_src, ":", linea, "> ")
  for texto in io.lines() do
    if texto == "cont" then break end
    local f = load("return " .. texto, "=depurador", "t", entorno)
    if f then print(pcall(f)) else print("expresion invalida") end
    io.write("> ")
  end
end

debug.sethook(al_cambiar_de_linea, "l")
