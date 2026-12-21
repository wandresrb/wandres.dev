async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
  const { data: creado } = await queryFulfilled;
  dispatch(
    api.util.updateQueryData("listarPosts", undefined, (borrador) => {
      adaptador.addOne(borrador, creado);
    }),
  );
},
