local function nombres_de(t)
  local ns = {}
  for k in pairs(t) do ns[#ns + 1] = tostring(k) end
  table.sort(ns)
  return ns
end

print(table.concat(nombres_de(table), "  "))
--> concat  insert  move  pack  remove  sort  unpack

print(table.concat(nombres_de(os), "  "))
--> clock  date  difftime  execute  exit  getenv  remove  rename
--> setlocale  time  tmpname
