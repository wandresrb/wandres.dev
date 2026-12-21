io.stdout:setvbuf("line")        -- diagnostico legible aunque se redirija
local f = assert(io.open("salida.dat", "wb"))
f:setvbuf("full", 1024 * 1024)   -- una sola escritura por megabyte
