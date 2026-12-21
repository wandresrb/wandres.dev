local mt = {}
mt.__gc = function(obj) print("finalizo", obj.id) end
local bien = setmetatable({ id = "A" }, mt)     -- marcado: mt ya tiene __gc

local mt2 = {}
local mal = setmetatable({ id = "B" }, mt2)     -- NO marcado
mt2.__gc = function(obj) print("finalizo", obj.id) end   -- demasiado tarde

bien, mal = nil, nil
collectgarbage("collect")                        -- imprime solo: finalizo  A
