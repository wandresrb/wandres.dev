local a, b = {}, {}
local reg = {}
reg[a] = "primera"
reg[b] = "segunda"
print(reg[a], reg[b])   --> primera   segunda   (dos claves distintas)

local mismo = a
print(reg[mismo])       --> primera             (misma identidad)
