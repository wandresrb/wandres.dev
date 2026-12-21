local x = 10          -- vive hasta el final del chunk
do
  local x = x + 1     -- otra variable distinta, oculta a la anterior
  print(x)            --> 11
end
print(x)              --> 10

for i = 1, 3 do
  local y = i * i     -- 'i' e 'y' solo existen dentro del cuerpo
end
-- aqui ni 'i' ni 'y' existen
