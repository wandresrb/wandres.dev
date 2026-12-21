local t = uv.new_timer()
t:start(0, 1000, function() end)
t:unref()   -- sigue disparando, pero ya no es razón para mantener nada en pie
-- t:ref()  -- lo vuelve a contar; ambas son idempotentes
