local api = vim.api

-- crear un buffer: listado en :ls y no efimero
local buf = api.nvim_create_buf(true, false)

-- el buffer que ve ahora mismo la ventana actual
local actual = api.nvim_get_current_buf()

-- todos los buffers que el editor conoce, listados o no
for _, b in ipairs(api.nvim_list_bufs()) do
  print(b, api.nvim_buf_get_name(b))
end
