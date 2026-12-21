createEffect(
  on([a, b], ([na, nb], [pa, pb]) => {
    console.log("cambió A o B:", na, nb, "antes:", pa, pb);
  })
);
