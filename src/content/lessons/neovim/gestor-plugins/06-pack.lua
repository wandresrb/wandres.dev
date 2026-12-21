-- 1) Instalar todo de una vez: una sola pasada de git
vim.pack.add({
  { src = "https://github.com/catppuccin/nvim", name = "catppuccin" },
  { src = "https://github.com/nvim-mini/mini.nvim" },
  { src = "https://github.com/folke/which-key.nvim" },
}, { load = true })

-- 2) Configurar cada uno en su fichero, en un orden que decides tú
for _, modulo in ipairs({
  "tema",        -- lua/plugins/tema.lua
  "mini",        -- lua/plugins/mini.lua
  "which-key",   -- lua/plugins/which-key.lua
}) do
  require("plugins." .. modulo)
end
