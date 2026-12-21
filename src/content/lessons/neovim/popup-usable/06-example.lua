-- Escribir contenido y blindar el buffer contra edicion accidental
local function llenar(buf, lineas)
  vim.bo[buf].modifiable = true
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, lineas)
  vim.bo[buf].modifiable = false
  vim.bo[buf].readonly = true
  vim.bo[buf].bufhidden = "wipe"     -- red de seguridad: sin ventana, el buffer se borra
end
