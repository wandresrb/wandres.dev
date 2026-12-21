local cola, programado = {}, false

local function encolar(linea)
  cola[#cola + 1] = linea
  if programado then return end
  programado = true
  vim.schedule(function()
    programado = false
    local lote = cola
    cola = {}
    vim.api.nvim_buf_set_lines(bufnr, -1, -1, false, lote)
  end)
end
