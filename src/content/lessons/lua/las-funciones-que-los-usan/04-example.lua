local csv = "ada,grace,alan,edsger"
for nombre in csv:gmatch("[^,]+") do io.write(nombre, " ") end

for clave, valor in ("a=1, b=2, c=3"):gmatch("(%w+)=(%w+)") do
  print(clave, valor)
end

-- contar lineas sin construirlas
local n = 0
for _ in ("uno\ndos\ntres"):gmatch("[^\n]+") do n = n + 1 end
print(n)                              --> 3
