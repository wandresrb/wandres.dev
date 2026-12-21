if api.nvim_buf_is_loaded(buf) then
  local n = api.nvim_buf_line_count(buf)
  print(("el buffer %d tiene %d lineas"):format(buf, n))
end
