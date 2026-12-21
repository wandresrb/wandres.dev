local ok, a, b, c = pcall(fn, x)
if not ok then return nil, a end   -- en el caso de fallo, a es el error
