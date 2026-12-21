vim.lsp.config("copilot", {
  cmd = { "copilot-language-server", "--stdio" },
  root_markers = { ".git" },
  init_options = {
    editorInfo = { name = "Neovim", version = tostring(vim.version()) },
    editorPluginInfo = { name = "Neovim", version = tostring(vim.version()) },
  },
})

vim.lsp.enable("copilot")

-- Las sugerencias se refrescan solas mientras estás en Insert.
-- (Si seguiste la lección 3.2, esta línea y la cadena de <Tab> —menú →
-- inline → Tab— ya están en tu lua/config/completado.lua. NO escribas
-- aquí otro vim.keymap.set de <Tab>: lo pisaría en silencio.)
vim.lsp.inline_completion.enable()

-- Lo único nuevo: si el servidor ofrece varias sugerencias, se recorren.
vim.keymap.set("i", "<M-]>", function() vim.lsp.inline_completion.select({ count = 1 }) end)
vim.keymap.set("i", "<M-[>", function() vim.lsp.inline_completion.select({ count = -1 }) end)
