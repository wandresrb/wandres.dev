-- Dentro del editor: perfil por plugin y confirmacion de que el tuyo no se cargo
:Lazy profile
vim.print(package.loaded["pico"] ~= nil)   -- debe ser falso hasta invocar el comando
:checkhealth pico
