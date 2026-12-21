vim.api.nvim_create_autocmd("LspAttach", {
  group = vim.api.nvim_create_augroup("lsp_attach", { clear = true }),
  callback = function(ev)
    local client = vim.lsp.get_client_by_id(ev.data.client_id)
    if not client then return end

    local map = function(keys, fn, desc)
      vim.keymap.set("n", keys, fn, { buffer = ev.buf, desc = "LSP: " .. desc })
    end

    -- Solo lo que Neovim no trae ya mapeado
    map("<leader>lf", function() vim.lsp.buf.format({ timeout_ms = 2000 }) end, "Formatear")
    map("<leader>lw", vim.lsp.buf.workspace_symbol, "Buscar simbolo en el proyecto")
    map("<leader>ld", vim.diagnostic.setqflist, "Diagnosticos al quickfix")

    -- Inlay hints (tipos en linea): estan apagados por defecto
    if client:supports_method("textDocument/inlayHint") then
      vim.lsp.inlay_hint.enable(true, { bufnr = ev.buf })
      map("<leader>lh", function()
        local on = vim.lsp.inlay_hint.is_enabled({ bufnr = ev.buf })
        vim.lsp.inlay_hint.enable(not on, { bufnr = ev.buf })
      end, "Alternar inlay hints")
    end

    -- Code lens: tambien apagado por defecto; se dibuja como lineas virtuales
    if client:supports_method("textDocument/codeLens") then
      vim.lsp.codelens.enable(true, { bufnr = ev.buf })
    end
  end,
})
