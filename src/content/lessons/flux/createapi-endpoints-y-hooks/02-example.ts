import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

interface Post { id: string; titulo: string; autorId: string }
interface NuevoPost { titulo: string }

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Post", "Autor"],
  endpoints: (builder) => ({
    listarPosts: builder.query<Post[], void>({
      query: () => "posts",
    }),
    obtenerPost: builder.query<Post, string>({
      query: (id) => `posts/${id}`,
    }),
    crearPost: builder.mutation<Post, NuevoPost>({
      query: (cuerpo) => ({ url: "posts", method: "POST", body: cuerpo }),
    }),
  }),
});
