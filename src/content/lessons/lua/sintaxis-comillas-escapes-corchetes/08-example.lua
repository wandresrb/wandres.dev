local euro = "\u{20AC}"           -- tres bytes en UTF-8
print(#euro)                      --> 3
print(euro)                       --> €

local acentuada = "caf\u{e9}"     -- dos bytes para la e acentuada
print(#acentuada)                 --> 5
