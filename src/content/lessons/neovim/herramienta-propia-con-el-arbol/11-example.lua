local timer = vim.uv.new_timer()
vim.api.nvim_create_autocmd({ "TextChanged", "InsertLeave" }, {
  callback = function(args)
    timer:stop()
    timer:start(300, 0, vim.schedule_wrap(function()
      if vim.api.nvim_buf_is_valid(args.buf) then publicar(args.buf, analizar(args.buf), 10) end
    end))
  end,
})
