local registro_de_eventos = {}          -- alcanzable desde _G

local function suscribir(objeto_pesado)
  registro_de_eventos[#registro_de_eventos + 1] = objeto_pesado
end

do
  local temporal = { datos = string.rep("x", 1e6) }
  suscribir(temporal)
end
-- temporal salio de alcance, pero el objeto sigue vivo:
-- hay un camino desde el registro hasta el, y con eso basta.
collectgarbage("collect")
print(collectgarbage("count"))           -- el megabyte sigue ahi
