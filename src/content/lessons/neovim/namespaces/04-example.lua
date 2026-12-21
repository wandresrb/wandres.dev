-- Todo el buffer
vim.api.nvim_buf_clear_namespace(0, ns, 0, -1)

-- Solo las lineas 10 a 19: redibujado parcial y barato
vim.api.nvim_buf_clear_namespace(0, ns, 10, 20)
