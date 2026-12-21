local f, err = io.open("no-existe.txt")
if not f then
  print("no se pudo abrir:", err)
end
