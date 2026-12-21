vim.keymap.set('n', '<leader>bd', function()
  local buf = vim.api.nvim_get_current_buf()
  if vim.bo[buf].modified then
    vim.notify('El buffer tiene cambios sin guardar', vim.log.levels.WARN)
    return
  end
  vim.api.nvim_buf_delete(buf, {})
end, { desc = 'Cerrar el buffer si está guardado' })
