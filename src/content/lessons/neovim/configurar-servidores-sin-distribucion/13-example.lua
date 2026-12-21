-- La tabla resuelta, tras comodin, ficheros lsp, after y config explicita.
-- Ojo: indexar por nombre TIENE el efecto de resolver la configuracion.
vim.print(vim.lsp.config["clangd"])

-- Comprobar si un nombre esta habilitado, sin resolverlo
vim.print(vim.lsp.is_enabled("clangd"))

-- Todas las configuraciones que atacarian a un filetype dado
vim.print(vim.lsp.get_configs({ filetype = "c", enabled = true }))

-- Que clientes tienen proceso vivo ahora mismo
vim.print(vim.tbl_map(function(c) return c.name end, vim.lsp.get_clients()))
