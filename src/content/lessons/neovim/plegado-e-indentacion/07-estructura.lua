vim.api.nvim_create_autocmd("FileType", {
  callback = function(args)
    if not vim.treesitter.get_parser(args.buf) then return end
    -- plegado: de Neovim
    vim.wo[0][0].foldmethod = "expr"
    vim.wo[0][0].foldexpr = "v:lua.vim.treesitter.foldexpr()"
    -- indentacion: del plugin, y experimental
    vim.bo[args.buf].indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
  end,
})
