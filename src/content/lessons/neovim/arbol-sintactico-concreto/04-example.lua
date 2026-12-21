-- Cadena de ancestros desde el cursor hasta la raiz
local node = vim.treesitter.get_node()
while node do
  local r1, c1, r2, c2 = node:range()
  print(string.format("%-24s nombre=%s  %d:%d -> %d:%d",
    node:type(), tostring(node:named()), r1, c1, r2, c2))
  node = node:parent()
end
