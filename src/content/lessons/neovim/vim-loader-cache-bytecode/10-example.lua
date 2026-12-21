vim.loader.disable()                       -- volver al buscador estandar
vim.loader.reset(vim.fn.stdpath("config")) -- invalidar todo lo que cuelgue de ahi
vim.print(vim.loader.find("telescope"))    -- que fichero resolveria este nombre
