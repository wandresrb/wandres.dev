function TituloDePost({ id }: { id: string }) {
  const { titulo } = useListarPostsQuery(undefined, {
    selectFromResult: ({ data }) => ({ titulo: data?.entities[id]?.titulo }),
  });
  return <h3>{titulo ?? "sin titulo"}</h3>;
}
