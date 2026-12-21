-- un sandbox completo en seis lineas, porque el entorno es solo una tabla
local permitido = {
  print = print, pairs = pairs, ipairs = ipairs,
  string = string, math = math, table = table,
}
local f = assert(load(codigo_del_usuario, "=extension", "t", permitido))
local ok, err = pcall(f)
