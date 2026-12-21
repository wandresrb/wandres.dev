local por_buffer = {}

local function debounce_buf(bufnr, ms, fn)
  if not por_buffer[bufnr] then
    por_buffer[bufnr] = debounce(ms, fn)
  end
  return por_buffer[bufnr]
end

-- y en BufDelete, cerrar el timer de ese buffer y quitarlo de la tabla
