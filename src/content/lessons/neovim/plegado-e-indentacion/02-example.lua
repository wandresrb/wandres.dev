vim.api.nvim_create_autocmd("FileType", {
  callback = function(args)
    -- get_parser devuelve nil si no hay parser: no lanza excepcion,
    -- asi que envolverlo en pcall no detecta nada.
    if not vim.treesitter.get_parser(args.buf) then return end
    vim.wo[0][0].foldmethod = "expr"
    vim.wo[0][0].foldexpr = "v:lua.vim.treesitter.foldexpr()"
    vim.wo[0][0].foldlevel = 99  -- abre todo al entrar
  end,
})

vim.o.foldlevelstart = 99        -- ficheros nuevos tambien abiertos
vim.o.foldtext = ""              -- conserva el resaltado en la linea plegada
vim.o.foldnestmax = 4            -- ignora anidamientos absurdamente profundos
