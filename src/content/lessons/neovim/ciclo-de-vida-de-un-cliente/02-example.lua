vim.lsp.config("gopls", {
  cmd = { "gopls" },
  filetypes = { "go", "gomod" },
  root_dir = function(bufnr, on_dir)
    local fname = vim.api.nvim_buf_get_name(bufnr)
    -- El modulo manda; si no hay modulo, cae al repositorio
    local mod = vim.fs.root(fname, { "go.mod" })
    on_dir(mod or vim.fs.root(fname, { ".git" }))
  end,
})
