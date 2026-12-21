local M = { buf = nil }

function M.obtener()
  if M.buf and api.nvim_buf_is_valid(M.buf) then
    return M.buf
  end
  M.buf = api.nvim_create_buf(false, true)
  vim.bo[M.buf].filetype = "milateral"
  vim.b[M.buf].milateral = true
  return M.buf
end
