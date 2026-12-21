// Sin trailing: el cuerpo queda enterrado entre parentesis
UIView.animate(withDuration: 0.3, animations: { vista.alpha = 0 })

// Con trailing: la llamada se lee como una estructura del lenguaje
UIView.animate(withDuration: 0.3) {
  vista.alpha = 0
}
