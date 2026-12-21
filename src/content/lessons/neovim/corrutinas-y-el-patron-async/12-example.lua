local terminado = false
vim.system({ "sleep", "1" }, {}, function() terminado = true end)

local ok = vim.wait(3000, function() return terminado end, 50)
print(ok)   -- true, en torno a un segundo después
