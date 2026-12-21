local recalcular = debounce(250, function(bufnr)
  if not vim.api.nvim_buf_is_valid(bufnr) then return end
  vim.diagnostic.reset(nil, bufnr)
  -- trabajo caro sobre el buffer, ya en contexto seguro
end)

vim.api.nvim_create_autocmd({ "TextChanged", "TextChangedI" }, {
  callback = function(ev) recalcular(ev.buf) end,
})
