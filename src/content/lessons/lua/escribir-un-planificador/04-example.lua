local function paso(t)
  local r = table.pack(coroutine.resume(t.co, table.unpack(t.args, 1, t.args.n)))
  if not r[1] then
    io.stderr:write("tarea muerta: ", tostring(r[2]), "\n")
    return
  end
  if coroutine.status(t.co) == "dead" then return end
  if r[2] == "dormir" then
    dormidas[#dormidas + 1] = { co = t.co, plazo = reloj() + (r[3] or 0) }
  else
    encolar(t.co)
  end
end
