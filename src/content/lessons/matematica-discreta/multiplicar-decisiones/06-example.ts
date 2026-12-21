for (const usuario of usuarios)          // 500
  for (const dispositivo of usuario.dispositivos)  // varía
    notificar(usuario, dispositivo)
