-- Sin esto, cada archivo se abre ENTERO PLEGADO y parece que has roto
-- el editor. Si te pasa alguna vez, zR lo abre todo. Lección 1.7.
vim.o.foldlevelstart = 99

vim.api.nvim_create_autocmd("FileType", {
  callback = function(args)
    -- ¿Hay parser para este tipo de archivo? Si no, no hacemos nada.
    local lang = vim.treesitter.language.get_lang(vim.bo[args.buf].filetype)
    if not lang or not vim.treesitter.language.add(lang) then return end

    vim.treesitter.start(args.buf, lang)                       -- resaltado
    vim.wo[0][0].foldexpr = "v:lua.vim.treesitter.foldexpr()"  -- plegado
    vim.wo[0][0].foldmethod = "expr"
  end,
})
