import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

interface Post { id: string; titulo: string }
interface NuevoPost { titulo: string }

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Post"],
  endpoints: (builder) => ({
    listarPosts: builder.query<Post[], void>({
      query: () => "posts",
      providesTags: ["Post"],
    }),
    crearPost: builder.mutation<Post, NuevoPost>({
      query: (cuerpo) => ({ url: "posts", method: "POST", body: cuerpo }),
      invalidatesTags: ["Post"],
    }),
  }),
});

export const { useListarPostsQuery, useCrearPostMutation } = api;
