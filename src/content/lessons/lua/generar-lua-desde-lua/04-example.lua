local function compilar_plantilla(texto, nombre)
  local p = {
    "local _tostring, _concat = tostring, table.concat\n",
    "return function (_ENV)\n",
    "local _s = {}\n",
  }
  local pos = 1
  while true do
    local i, j = string.find(texto, "%$%b()", pos)
    if not i then break end
    p[#p + 1] = string.format("_s[#_s+1] = %q\n", string.sub(texto, pos, i - 1))
    p[#p + 1] = "_s[#_s+1] = _tostring(" .. string.sub(texto, i + 2, j - 1) .. ")\n"
    pos = j + 1
  end
  p[#p + 1] = string.format("_s[#_s+1] = %q\n", string.sub(texto, pos))
  p[#p + 1] = "return _concat(_s)\nend\n"

  local chunk, err = load(table.concat(p), "=plantilla:" .. nombre, "t")
  if not chunk then return nil, err end
  return chunk()
end

local render = compilar_plantilla("Hola $(nombre), tienes $(n) mensajes.", "saludo")
print(render({ nombre = "Ada", n = 3 }))   --> Hola Ada, tienes 3 mensajes.
