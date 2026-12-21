local a = load("error('roto')")
local b = load("error('roto')", "=configuracion del usuario")
local c = load("error('roto')", "@/etc/app/init.lua")

print(select(2, pcall(a)))  --> [string "error('roto')"]:1: roto
print(select(2, pcall(b)))  --> configuracion del usuario:1: roto
print(select(2, pcall(c)))  --> /etc/app/init.lua:1: roto
