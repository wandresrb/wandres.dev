import { describe, it, expect } from 'vitest'
import { setupStore } from '../store'
import { cargarUsuarios } from './usuariosSlice'
import { server } from '../test/server'
import { http, HttpResponse } from 'msw'

it('carga usuarios y los deja en el estado', async () => {
  const store = setupStore()
  await store.dispatch(cargarUsuarios())
  const estado = store.getState().usuarios
  expect(estado.estado).toBe('exito')
  expect(estado.ids).toEqual(['u1'])
})

it('registra el error cuando el servidor falla', async () => {
  server.use(
    http.get('/api/usuarios', () => new HttpResponse(null, { status: 500 })),
  )
  const store = setupStore()
  const resultado = await store.dispatch(cargarUsuarios())
  expect(cargarUsuarios.rejected.match(resultado)).toBe(true)
  expect(store.getState().usuarios.estado).toBe('error')
})
