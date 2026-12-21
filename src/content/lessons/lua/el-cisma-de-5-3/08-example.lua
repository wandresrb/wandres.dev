for i = 1, 3 do io.write(math.type(i), " ") end    --> integer integer integer
print()
for i = 1, 3, 1.0 do io.write(math.type(i), " ") end  --> float float float
