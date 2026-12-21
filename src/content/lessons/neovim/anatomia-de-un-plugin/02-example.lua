-- La lista real, ya expandida, en el orden en que se recorre
vim.print(vim.api.nvim_list_runtime_paths())

-- Buscar un fichero en todas las rutas a la vez
vim.print(vim.api.nvim_get_runtime_file("plugin/*.lua", true))

-- Anadir tu carpeta de trabajo al frente, sin gestor de por medio
vim.opt.rtp:prepend(vim.fn.expand("~/dev/mi-plugin.nvim"))
