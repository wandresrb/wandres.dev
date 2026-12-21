local _, meta = unpack(vim.api.nvim_get_api_info())
vim.print(meta.version)   -- major, minor, patch... y api_level

-- Que funciones estan obsoletas en esta compilacion
local muertas = vim.iter(meta.functions)
  :filter(function(f) return f.deprecated_since ~= nil end)
  :map(function(f) return f.name .. " -> obsoleta desde el nivel " .. f.deprecated_since end)
  :totable()
vim.print(muertas)
