-- Correcto: describe la pregunta, no la interfaz
local function renombrar_simbolo()
  local actual = vim.fn.expand("<cword>")
  vim.ui.input({ prompt = "Nuevo nombre: ", default = actual }, function(nombre)
    if not nombre or nombre == "" or nombre == actual then return end
    vim.lsp.buf.rename(nombre)
  end)
end
