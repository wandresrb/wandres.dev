local function cronometrar(fn)
  local t0 = vim.uv.hrtime()
  fn()
  return (vim.uv.hrtime() - t0) / 1e6 -- milisegundos
end

local p = assert(vim.treesitter.get_parser(0))
print("primer parseo:", cronometrar(function() p:parse(true) end))
print("sin cambios:  ", cronometrar(function() p:parse(true) end))
