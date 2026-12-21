for pos, cp in utf8.codes("añoß") do
  print(pos, cp, utf8.char(cp))
end
--> 1  97   a
--> 2  241  ñ
--> 4  111  o
--> 5  223  ß

print(utf8.len("a\xFFb"))      --> nil  2   (byte invalido en la posicion 2)
