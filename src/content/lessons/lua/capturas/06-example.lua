local s = "alfa beta gamma"

print(s:match("()beta()"))                 --> 6   10
for pos, palabra in s:gmatch("()(%a+)") do
  print(pos, palabra)                      --> 1 alfa / 6 beta / 11 gamma
end

-- medir sangria sin cortar la cadena
local function sangria(l) return l:match("^%s*()") - 1 end
print(sangria("      texto"))              --> 6
