vim.api.nvim_create_autocmd("LspAttach", {
  callback = function(args)
    local bufnr = args.buf
    local client = vim.lsp.get_client_by_id(args.data.client_id)
    local function map(lhs, rhs, desc)
      vim.keymap.set("n", lhs, rhs, { buffer = bufnr, desc = desc })
    end

    -- Acciones propias en el prefijo de lider; los saltos, en corchete.
    -- Nada de Ctrl-Espacio ni Tab: pertenecen al autocompletado.
    map("<leader>lf", function() vim.lsp.buf.format({ timeout_ms = 2000 }) end, "formatear")
    map("<leader>lw", vim.lsp.buf.workspace_symbol, "simbolo del proyecto")

    -- Comportamiento condicionado a lo que ESTE servidor sabe hacer
    if client and client:supports_method("textDocument/documentHighlight") then
      local grupo = vim.api.nvim_create_augroup("resaltado_lsp", { clear = false })
      vim.api.nvim_create_autocmd("CursorHold", {
        group = grupo, buffer = bufnr, callback = vim.lsp.buf.document_highlight,
      })
      vim.api.nvim_create_autocmd("CursorMoved", {
        group = grupo, buffer = bufnr, callback = vim.lsp.buf.clear_references,
      })
    end
  end,
})
