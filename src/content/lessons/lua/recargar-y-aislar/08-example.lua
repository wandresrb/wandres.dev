local entorno = {
  pairs = pairs, ipairs = ipairs, type = type, tostring = tostring,
  math = math, string = string, table = table,
}
entorno._G = entorno

local plugin = assert(cargar_aislado("plugins/saludo.lua", entorno))
