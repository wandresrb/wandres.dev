local function nivel1()
  local a = "A"
  return function()          -- nivel 2
    return function()        -- nivel 3, usa una local de nivel 1
      return a
    end
  end
end

print(nivel1()()())          --> A
