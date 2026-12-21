function Perro:describir()
  return Animal.describir(self) .. " y es de raza " .. self.raza
end
