-- lua/pico/init.lua
local M = {}

M.defaults = {
  ruta = vim.fn.stdpath("data") .. "/pico",
  ventana = { ancho = 0.6, alto = 0.6, borde = "rounded" },
  filetype = "markdown",
  atajos = { abrir = "<leader>pp", cerrar = "q" },
  autoguardar = true,
}

M.options = nil   -- nil significa: todavia nadie ha configurado esto

function M.setup(opts)
  M.options = vim.tbl_deep_extend("force", M.defaults, opts or {})
  return M
end

return M
