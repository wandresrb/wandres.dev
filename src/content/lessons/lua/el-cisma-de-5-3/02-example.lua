-- semantica de Lua 5.2: todo es double
local id = 9007199254740993      -- 2^53 + 1, un identificador legitimo
print(id == 9007199254740992)    --> true en 5.2, false en 5.3
