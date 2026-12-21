vim.api.nvim_create_autocmd({ "BufWritePost", "BufEnter" }, {
pattern = "*.scm",
callback = function(args) vim.treesitter.query.lint(args.buf) end,
})
