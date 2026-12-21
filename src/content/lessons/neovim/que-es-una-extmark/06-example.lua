-- Todas las marcas del namespace en las lineas 0 a 49
local lista = vim.api.nvim_buf_get_extmarks(0, ns, 0, 49, {
  details = true,
  overlap = true,
})

-- Solo la marca que cubre la posicion del cursor
local fila = vim.api.nvim_win_get_cursor(0)[1] - 1
local aqui = vim.api.nvim_buf_get_extmarks(0, ns, { fila, 0 }, { fila, -1 }, {})
