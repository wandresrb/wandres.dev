local marcas = vim.api.nvim_buf_get_extmarks(0, ns, 0, -1, { details = true })
for _, m in ipairs(marcas) do
  local id, fila, col, detalle = m[1], m[2], m[3], m[4]
  print(id, fila, col, vim.inspect(detalle))
end
