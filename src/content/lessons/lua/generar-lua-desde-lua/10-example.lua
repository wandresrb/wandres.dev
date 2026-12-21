local clave = 'x"] = os.exit() --'
local malo  = 'local t = {}\nt["' .. clave .. '"] = 1\nreturn t'
local bueno = 'local t = {}\nt[' .. string.format("%q", clave) .. '] = 1\nreturn t'
