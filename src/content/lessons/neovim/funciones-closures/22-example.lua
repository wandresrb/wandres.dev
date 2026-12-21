local Cola = {}
Cola.__index = Cola                        -- los metodos se buscan aqui
function Cola.new() return setmetatable({ n = 0 }, Cola) end
function Cola:push(v) self.n = self.n + 1; self[self.n] = v; return self end
local q = Cola.new():push("a"):push("b")   -- encadenable por el return self
