local nombres = vim.iter(vim.api.nvim_list_bufs())
  :filter(function(b) return vim.bo[b].buflisted end)
  :map(function(b) return vim.api.nvim_buf_get_name(b) end)
  :filter(function(n) return n ~= "" end)
  :totable()

local total = vim.iter({ { 1, 2 }, { 3 } }):flatten():fold(0, function(acc, n)
  return acc + n
end)
