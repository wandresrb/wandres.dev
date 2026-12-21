local function esperar_ok(iniciar)
  local err, valor = esperar(iniciar)
  if err then error(err, 2) end
  return valor
end
