-- lo que el grupo declara: probablemente solo un link
vim.print(vim.api.nvim_get_hl(0, { name = "luaFunction" }))

-- lo que el grupo acaba mostrando, con la cadena ya resuelta
vim.print(vim.api.nvim_get_hl(0, { name = "luaFunction", link = false }))
