-- Con lazy.nvim: una spec que apunta a disco. El campo dev evita cualquier red.
return {
  "willy/pico.nvim",
  dir = vim.fn.expand("~/dev/pico.nvim"),
  dev = true,
  cmd = "Pico",
  opts = { autoguardar = true },
}

-- Alternativa global: todo lo que este bajo ese directorio se toma en local
require("lazy").setup({
  spec = { { import = "plugins" } },
  dev = { path = "~/dev", patterns = { "pico" }, fallback = true },
})
