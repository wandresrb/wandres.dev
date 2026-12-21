local t = uv.new_timer()
local quedan = 5

t:start(0, 500, function()        -- siguiente vuelta, y luego cada 500 ms
  quedan = quedan - 1
  if quedan == 0 then
    t:stop()
    t:close()
  end
end)
