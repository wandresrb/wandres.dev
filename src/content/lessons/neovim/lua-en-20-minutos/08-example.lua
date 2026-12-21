local x = 1
do                       -- un bloque explicito, util para acotar vidas
  local x = 2            -- sombrea a la de fuera
  print(x)               --> 2
end
print(x)                 --> 1   intacta
