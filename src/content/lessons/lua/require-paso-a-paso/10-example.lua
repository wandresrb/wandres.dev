package.preload["tardio"] = function() print("me ejecuto ahora") ; return {} end
print(package.loaded["tardio"])   --> nil, todavia no se ha pedido
local t = require("tardio")       --> imprime: me ejecuto ahora
print(package.loaded["tardio"] == t)  --> true, ya esta fabricado
