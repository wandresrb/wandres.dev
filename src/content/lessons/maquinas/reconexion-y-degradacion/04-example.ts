calidad: {
  initial: 'alta',
  states: {
    alta: { on: { SUFRE: 'media' } },
    media: { on: { SUFRE: 'baja', HOLGURA: 'alta' } },
    baja: { on: { SUFRE: 'solo_audio', HOLGURA: 'media' } },
    solo_audio: { on: { HOLGURA: 'baja' } },
  },
}
