const canal = new BroadcastChannel('auth')

canal.onmessage = (e) => {
  if (e.data.tipo === 'fin') actorAuth.send({ type: 'CIERRE_EXTERNO', motivo: e.data.motivo })
}

// En la maquina, el aviso ajeno entra por una arista distinta que no revoca de nuevo.
CIERRE_EXTERNO: [
  { target: 'expirado', guard: 'motivoEsCaducidad' },
  { target: 'anonimo' },
],
