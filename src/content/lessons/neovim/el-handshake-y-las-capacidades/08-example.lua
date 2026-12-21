-- Enganchar el momento exacto en que un servidor queda adjunto y disponible.
vim.api.nvim_create_autocmd("LspAttach", {
  callback = function(ev)
    local c = vim.lsp.get_client_by_id(ev.data.client_id)
    if not c then return end

    -- Mapear solo lo que este servidor prometio: nada de teclas mudas.
    local mapa = {
      ["textDocument/definition"]     = { "gd", vim.lsp.buf.definition },
      ["textDocument/references"]     = { "grr", vim.lsp.buf.references },
      ["textDocument/rename"]         = { "grn", vim.lsp.buf.rename },
      ["textDocument/implementation"] = { "gri", vim.lsp.buf.implementation },
    }
    for metodo, par in pairs(mapa) do
      if c:supports_method(metodo) then
        vim.keymap.set("n", par[1], par[2], { buffer = ev.buf })
      end
    end
  end,
})

-- Cambiar opciones sin reiniciar ni reindexar.
local c = vim.lsp.get_clients({ name = "luals" })[1]
if c then
  c.settings = vim.tbl_deep_extend("force", c.settings or {}, {
    Lua = { diagnostics = { globals = { "vim" } } },
  })
  c:notify("workspace/didChangeConfiguration", { settings = c.settings })
end
