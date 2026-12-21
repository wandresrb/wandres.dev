collectgarbage("collect")
local antes = collectgarbage("count")
local viveros = {}
for i = 1, 100000 do
  viveros[i] = coroutine.create(function() coroutine.yield() end)
end
collectgarbage("collect")
print((collectgarbage("count") - antes) / 100000, "KiB por corrutina suspendida")
