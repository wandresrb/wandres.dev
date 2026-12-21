-- lua/pico/init.lua
local M = { _estado = { ruta = nil } }

function M.setup(opts)
  M.options = require("pico.config").resolver(opts)
  local grupo = vim.api.nvim_create_augroup("Pico", { clear = true })
  vim.api.nvim_create_autocmd("VimLeavePre", { group = grupo, callback = M.cerrar })
  vim.api.nvim_create_autocmd("VimResized", { group = grupo, callback = function()
    local ui = require("pico.ui")
    if ui.abierto() then vim.api.nvim_win_set_config(ui.win, ui.geometria(M.options)) end
  end })
  return M
end

function M.alternar()
  local ui = require("pico.ui")
  if ui.abierto() then return ui.cerrar() end
  local o = M.options or M.setup({}).options    -- tolera que nadie llamase a setup
  M._estado.ruta = require("pico.config").ruta_nota(o)
  ui.abrir(o, M._estado.ruta)
end
M.cerrar = function() require("pico.ui").cerrar() end
return M
