local ns = vim.api.nvim_create_namespace("demo.extmarks")
local bufnr = 0

-- Fila 11 (la duodecima linea), columna 4. Ambas base cero.
local id = vim.api.nvim_buf_set_extmark(bufnr, ns, 11, 4, {})

-- Mas tarde: devuelve la posicion VIGENTE, no la original.
local pos = vim.api.nvim_buf_get_extmark_by_id(bufnr, ns, id, {})
print(pos[1], pos[2])
