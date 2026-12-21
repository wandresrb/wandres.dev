vim.print(vim.fn.getcompletion("fold", "option"))     -- opciones que empiezan por fold
vim.print(vim.fn.getcompletion("str", "function"))    -- funciones de Vimscript
vim.print(vim.fn.getcompletion("Buf", "event"))       -- eventos de autocomando
vim.print(vim.fn.getcompletion("lsp", "help"))        -- etiquetas de ayuda
