// React: la dependencia se declara en un array, un lint la vigila
useEffect(() => {
  sincronizar(userId);
}, [userId]);

// Solid: la dependencia se descubre leyendola dentro del efecto
createEffect(() => {
  sincronizar(props.userId);
});
