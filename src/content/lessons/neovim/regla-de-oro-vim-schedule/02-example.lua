local uv = vim.uv
local t = uv.new_timer()

t:start(100, 0, function()
  vim.api.nvim_buf_set_lines(0, 0, -1, false, { "hola" })
  -- E5560: nvim_buf_set_lines must not be called in a fast event context
end)
