local grupos = {}

function M.activar(bufnr)
  bufnr = bufnr or vim.api.nvim_get_current_buf()
  if grupos[bufnr] then return end

  local grupo = vim.api.nvim_create_augroup("anchoaviso." .. bufnr, { clear = true })
  grupos[bufnr] = grupo

  vim.api.nvim_create_autocmd(
    { "TextChanged", "TextChangedI", "WinScrolled", "BufEnter" },
    { group = grupo, buffer = bufnr, callback = function() programar(bufnr) end }
  )
  vim.api.nvim_create_autocmd("BufWipeout", {
    group = grupo, buffer = bufnr, callback = function() M.desactivar(bufnr) end,
  })

  programar(bufnr)
end

function M.desactivar(bufnr)
  bufnr = bufnr or vim.api.nvim_get_current_buf()
  if grupos[bufnr] then
    vim.api.nvim_del_augroup_by_id(grupos[bufnr])
    grupos[bufnr] = nil
  end
  if vim.api.nvim_buf_is_valid(bufnr) then
    vim.api.nvim_buf_clear_namespace(bufnr, ns, 0, -1)
  end
end

vim.api.nvim_create_user_command("AnchoAviso", function()
  local b = vim.api.nvim_get_current_buf()
  if grupos[b] then M.desactivar(b) else M.activar(b) end
end, { desc = "Alterna el aviso de lineas largas" })

return M
