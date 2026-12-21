print(string.format("%d", 7.0))       --> 7
-- string.format("%d", 7.5)           --> error: number has no integer representation
print(string.format("%x", 255))       --> ff
print(string.format("%.2f", 1/3))     --> 0.33
print(string.format("%a", 0.5))       --> 0x1p-1
