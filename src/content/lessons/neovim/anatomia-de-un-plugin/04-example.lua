-- Estructura minima de un plugin llamado pico.nvim
-- pico.nvim/
--   plugin/pico.lua        -> se ejecuta solo, debe ser minimo
--   lua/pico/init.lua      -> require("pico")
--   lua/pico/config.lua    -> require("pico.config")
--   doc/pico.txt           -> :help pico

-- plugin/pico.lua
if vim.g.loaded_pico then return end   -- guarda contra doble ejecucion
vim.g.loaded_pico = true

vim.api.nvim_create_user_command("Pico", function(opts)
  require("pico").abrir(opts.args)      -- el require ocurre AQUI, no arriba
end, { nargs = "?", desc = "abre el bloc del proyecto" })
