import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Usuario'],
  endpoints: (build) => ({
    getUsuario: build.query<Usuario, string>({
      query: (id) => `/usuario/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Usuario', id }],
    }),
    renombrar: build.mutation<Usuario, { id: string; nombre: string }>({
      query: ({ id, nombre }) => ({ url: `/usuario/${id}`, method: 'PATCH', body: { nombre } }),
      // al mutar, invalida la clave y RTK Query revalida sola
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Usuario', id }],
    }),
  }),
})

export const { useGetUsuarioQuery, useRenombrarMutation } = api
