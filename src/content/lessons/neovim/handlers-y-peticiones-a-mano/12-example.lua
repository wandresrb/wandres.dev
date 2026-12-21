vim.lsp.config("rust_analyzer", {
  handlers = {
    ["textDocument/hover"] = function(err, result, ctx, config)
      config = vim.tbl_deep_extend("force", config or {}, { border = "rounded" })
      return vim.lsp.handlers.hover(err, result, ctx, config)
    end,
  },
})
