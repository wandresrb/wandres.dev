-- Todo lo que venga de fuera del proceso se carga en modo texto. Sin excepciones.
local chunk, err = load(entrada, "=entrada remota", "t", entorno_restringido)
if not chunk then
  return nil, "no compila: " .. err
end
