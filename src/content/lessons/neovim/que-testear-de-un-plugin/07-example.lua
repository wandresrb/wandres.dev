local M = {}

local real = {
  lineas   = function(buf, a, b) return vim.api.nvim_buf_get_lines(buf, a, b, false) end,
  escribir = function(buf, a, b, l) vim.api.nvim_buf_set_lines(buf, a, b, false, l) end,
  avisar   = function(msg) vim.notify(msg) end,
}

function M.nuevo(editor)
  return setmetatable({ editor = editor or real }, { __index = M })
end

function M:sangrar(buf, desde, hasta, ancho)
  local prefijo = string.rep(" ", ancho)
  local origen = self.editor.lineas(buf, desde, hasta)
  local salida = {}
  for i, l in ipairs(origen) do
    salida[i] = l == "" and l or (prefijo .. l)
  end
  self.editor.escribir(buf, desde, hasta, salida)
  return #salida
end

return M
