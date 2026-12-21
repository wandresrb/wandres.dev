vim.bo[buf].buftype = "acwrite"
api.nvim_buf_set_name(buf, "consulta://usuarios")

api.nvim_create_autocmd("BufWriteCmd", {
  buffer = buf,
  callback = function()
    local lineas = api.nvim_buf_get_lines(buf, 0, -1, false)
    aplicar(lineas)                 -- tu definicion de "guardar"
    vim.bo[buf].modified = false    -- sin esto, :wq seguira quejandose
  end,
})
