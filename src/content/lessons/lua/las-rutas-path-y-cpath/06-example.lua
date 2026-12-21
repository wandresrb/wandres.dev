-- Prioridad sobre lo ya existente
package.path = "./lib/?.lua;./lib/?/init.lua;" .. package.path

-- Recurso de ultimo momento, despues de todo lo demas
package.path = package.path .. ";./extras/?.lua"
