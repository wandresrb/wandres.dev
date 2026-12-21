-- Cuidado: una marca que empieza en la linea 3 y acaba en la 40
-- NO se borra con esta llamada, porque su inicio queda fuera.
vim.api.nvim_buf_clear_namespace(0, ns, 10, 20)
