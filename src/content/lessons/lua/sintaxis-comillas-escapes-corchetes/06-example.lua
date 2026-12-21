local nulo = "\0"                 -- Lua admite el byte cero dentro de cadenas
print(#"a\0b")                    --> 3
local esc = "\27[1m"              -- secuencia ANSI en decimal
local esc2 = "\x1b[1m"            -- la misma, en hexadecimal
print(esc == esc2)                --> true
