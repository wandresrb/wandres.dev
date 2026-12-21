-- lua/mi-plugin/health.lua : responde a  :checkhealth mi-plugin
local M = {}

function M.check()
  vim.health.start("mi-plugin")
  if vim.fn.has("nvim-0.10") == 1 then
    vim.health.ok("version de Neovim suficiente")
  else
    vim.health.error("se requiere Neovim 0.10 o superior")
  end
  if vim.fn.executable("rg") == 1 then
    vim.health.ok("ripgrep encontrado")
  else
    vim.health.warn("ripgrep ausente", { "instálalo para la busqueda rapida" })
  end
end

return M
