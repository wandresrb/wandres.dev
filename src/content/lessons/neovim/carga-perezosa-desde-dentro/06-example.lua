-- Al cargarse tarde, adjuntarse tambien a los buffers ya abiertos
function M.setup(opts)
  M.options = require("pico.config").resolver(opts)
  local grupo = vim.api.nvim_create_augroup("Pico", { clear = true })
  vim.api.nvim_create_autocmd("FileType", {
    group = grupo, pattern = M.options.filetype,
    callback = function(ev) M.markdown.adjuntar(ev.buf) end,
  })
  -- Recuperacion: los buffers que ya cumplen la condicion no dispararan el evento
  for _, buf in ipairs(vim.api.nvim_list_bufs()) do
    if vim.api.nvim_buf_is_loaded(buf) and vim.bo[buf].filetype == M.options.filetype then
      M.markdown.adjuntar(buf)
    end
  end
end
