-- Solo cambio los marcadores de raiz; cmd, filetypes y settings
-- siguen viniendo de la ficha del repositorio de configuraciones
vim.lsp.config("pyright", {
  root_markers = { "pyproject.toml", "uv.lock", ".git" },
})
