vim.api.nvim_create_autocmd({ 'BufWipeout', 'BufDelete' }, {
  callback = function(ev)
    local h = en_curso[ev.buf]
    if h and not h:is_closing() then h:kill('sigterm') end
    en_curso[ev.buf] = nil
  end,
})

vim.api.nvim_create_autocmd('VimLeavePre', {
  callback = function()
    for _, h in pairs(en_curso) do
      if not h:is_closing() then h:kill('sigterm') end
    end
  end,
})
