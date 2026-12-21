local function tres() return "a", "b", "c" end

local x = { tres() }          -- #x == 3   : expande
local y = { tres(), "z" }     -- #y == 2   : recorta a "a", luego "z"
local z = { (tres()) }        -- #z == 1   : los parentesis fuerzan un valor
