local t0 = os.clock()
local suma = 0
for i = 1, 20000000 do suma = suma + i end
print(string.format("procesador: %.3f s", os.clock() - t0))
