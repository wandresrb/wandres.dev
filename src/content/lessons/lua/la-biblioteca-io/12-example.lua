for linea in io.lines("config.txt") do        -- se cierra solo al terminar
  if linea:match("^#") then goto continue end
  print(linea)
  ::continue::
end

local f = assert(io.open("config.txt"))
for linea in f:lines("L") do print(#linea) end  -- f sigue abierto
f:close()                                       -- cierre a tu cargo
