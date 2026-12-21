-- Nada en la configuracion revela si al otro lado hay un compilador,
-- un envoltorio sobre una herramienta antigua o un intermediario.
vim.lsp.config["puente"] = {
  cmd = { "efm-langserver" },
  filetypes = { "markdown", "sh", "yaml" },
  root_markers = { ".git" },
}

-- Varios clientes adjuntos al mismo buffer: la pregunta correcta nunca es
-- que soporta el servidor, sino que soporta alguno de los adjuntos.
local function alguno_soporta(metodo)
  for _, c in ipairs(vim.lsp.get_clients({ bufnr = 0 })) do
    if c:supports_method(metodo) then return c end
  end
end
