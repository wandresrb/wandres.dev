-- SI son llamadas de cola
return f(x)
return t.metodo(a, b)
return obj:metodo(a)          -- el azucar de dos puntos no estorba
return f(...)                 -- reenvio de varargs, tambien califica

-- NO son llamadas de cola
return (f(x))                 -- los parentesis ajustan a un valor: hay trabajo
return f(x) + 1               -- queda una suma pendiente
return f(x), 0                -- la llamada no es el unico valor de la lista
return f(x) or 0              -- hay que inspeccionar el resultado
local r = f(x); return r      -- se vuelve al llamante antes de retornar

-- Caso sutil: una variable de cierre en ambito impide ceder el marco
local function con_cierre()
  local recurso <close> = abrir()
  return siguiente()          -- hay que cerrar el recurso al salir
end
