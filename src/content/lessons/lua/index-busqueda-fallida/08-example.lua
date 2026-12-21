local a, b = {}, {}
setmetatable(a, {__index = b})
setmetatable(b, {__index = a})       -- ciclo
print(a.loquesea)                    --> error: '__index' chain too long; possibly looping
