set statusline=%!v:lua.require'mi.linea'.render()
inoremap <expr> <Tab> v:lua.require'mi.tab'.siguiente()
