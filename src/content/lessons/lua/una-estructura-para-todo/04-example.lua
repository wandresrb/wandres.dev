local t = { a = 1 }
print(t.a, t.b, t[1])   --> 1   nil   nil
t.b = 2                 -- crear un campo es asignarlo, no declararlo
