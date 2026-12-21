-- lua/pico/health.lua : lo ejecuta :checkhealth pico
local H = {}
function H.check()
  vim.health.start("pico.nvim")
  if vim.fn.has("nvim-0.10") == 1 then vim.health.ok("version de Neovim suficiente")
  else vim.health.error("se requiere Neovim 0.10 o superior") end
  local o = require("pico").options or require("pico.config").defaults
  if vim.fn.isdirectory(o.dir) == 1 then vim.health.ok("directorio de notas: " .. o.dir)
  else vim.health.warn("el directorio se creara al abrir la primera nota") end
  vim.health.info("nota de este proyecto: " .. require("pico.config").ruta_nota(o))
end
return H
