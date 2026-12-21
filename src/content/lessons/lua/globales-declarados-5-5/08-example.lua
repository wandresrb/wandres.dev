X = 1       -- Ok, global por defecto
do
  global Y  -- anula la declaracion implicita inicial
  Y = 1     -- Ok, Y esta declarada
  X = 1     -- ERROR, X no esta declarada
end
X = 2       -- Ok, global por defecto otra vez
