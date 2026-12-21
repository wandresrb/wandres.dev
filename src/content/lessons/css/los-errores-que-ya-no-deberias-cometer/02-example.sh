# escalada de especificidad
grep -rn "!important" src/ | wc -l
grep -rEn "#[a-zA-Z][-_a-zA-Z0-9]*\s*[,{]" src/

# valores duplicados fuera de la capa de tokens
grep -rn "#[0-9a-fA-F]\{6\}" src/ | wc -l

# parches conocidos
grep -rn "overflow-x: *hidden" src/
grep -rn "outline: *\(none\|0\)" src/
grep -rEn "z-index: *[0-9]{4,}" src/
grep -rn "will-change" src/

# estado que deberia estar en CSS
grep -rn "classList.\(add\|remove\|toggle\)" src/ | wc -l
