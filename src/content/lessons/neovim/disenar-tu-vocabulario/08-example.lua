vim.api.nvim_create_user_command('Chuleta', function()
  local filas = { '| Modo | Tecla | Acción |', '|---|---|---|' }
  for _, modo in ipairs({ 'n', 'x', 'o', 'i', 't' }) do
    for _, m in ipairs(vim.api.nvim_get_keymap(modo)) do
      if m.desc and m.desc ~= '' then
        filas[#filas + 1] = ('| %s | %s | %s |'):format(modo, vim.fn.keytrans(m.lhs), m.desc)
      end
    end
  end
  vim.cmd('enew')
  vim.bo.filetype = 'markdown'
  vim.bo.buftype = 'nofile'
  vim.api.nvim_buf_set_lines(0, 0, -1, false, filas)
end, { desc = 'Volcar todos los atajos documentados a un buffer' })
