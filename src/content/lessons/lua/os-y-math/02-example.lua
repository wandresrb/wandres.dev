local ahora = os.time()
print(os.date("%Y-%m-%d %H:%M:%S", ahora))    -- hora local
print(os.date("!%Y-%m-%dT%H:%M:%SZ", ahora))  -- hora universal

local t = os.date("*t", ahora)
print(t.year, t.month, t.day, t.wday, t.yday, t.isdst)

local cumple = os.time{ year = 1993, month = 7, day = 28, hour = 12 }
print(os.difftime(ahora, cumple) / 86400, "dias transcurridos")
