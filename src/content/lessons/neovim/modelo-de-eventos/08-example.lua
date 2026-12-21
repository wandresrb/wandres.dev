-- Atajos del LSP que solo existen donde hay servidor adjunto
vim.api.nvim_create_autocmd("LspAttach", {
  callback = function(args)
    local cliente = vim.lsp.get_client_by_id(args.data.client_id)
    if not cliente then
      return
    end
    local opts = { buffer = args.buf, silent = true }
    -- Nada de gd ni K: en 0.12 el hover ya esta en K y la definicion en
    -- Ctrl-]. Aqui solo se añade lo que NO viene de fabrica.
    vim.keymap.set("n", "<leader>cf", function()
      vim.lsp.buf.format({ async = true })
    end, opts)
    if cliente:supports_method("textDocument/inlayHint") then
      vim.lsp.inlay_hint.enable(true, { bufnr = args.buf })
    end
  end,
})
