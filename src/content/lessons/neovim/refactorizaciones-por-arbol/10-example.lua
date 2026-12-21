local function valido(buf)
  local parser = vim.treesitter.get_parser(buf)
  if not parser then return true end     -- sin arbol no hay postcondicion que comprobar
  local root = parser:parse(true)[1]:root()   -- true: reparsea el buffer entero
  return not root:has_error()
end
