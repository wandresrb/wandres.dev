local tick = vim.api.nvim_buf_get_changedtick(bufnr)
vim.system({ 'stylua', '-' }, { stdin = lineas, text = true }, function(obj)
  vim.schedule(function()
    if obj.code ~= 0 then return end
    if vim.api.nvim_buf_get_changedtick(bufnr) ~= tick then return end  -- ya cambió
    -- aplicar igual que antes
  end)
end)
