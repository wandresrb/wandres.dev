print(type(nil))        --> nil       ausencia de valor
print(type(true))       --> boolean
print(type(42))         --> number    doble IEEE 754, no hay int
print(type("hola"))     --> string    inmutable e internada
print(type({}))         --> table     la unica estructura compuesta
print(type(print))      --> function  valor de primera clase
print(type(coroutine.create(function() end)))  --> thread
print(type(vim.uv.new_timer()))                --> userdata
