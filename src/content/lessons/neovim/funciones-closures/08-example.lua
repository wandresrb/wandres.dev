local function registrar(nivel, ...)
  local partes = {}
  for i = 1, select("#", ...) do                  -- cuenta de verdad
    partes[i] = vim.inspect((select(i, ...)))     -- i-esimo argumento
  end
  vim.notify(table.concat(partes, " "), nivel)
end

registrar(vim.log.levels.WARN, "ruta", nil, 42)   -- tres argumentos, no uno
