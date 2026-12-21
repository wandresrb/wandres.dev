local function mutar(t) t.x = 1 end      -- se ve desde fuera
local function reemplazar(t) t = {} end  -- no se ve: solo cambia la ranura local
