local f, err = load("return 2 + 3")
print(f)                   --> function: 0x55a...
print(f())                 --> 5

local g, err2 = load("return 2 +")
print(g)                   --> nil
print(err2)                --> [string "return 2 +"]:1: unexpected symbol near '<eof>'
