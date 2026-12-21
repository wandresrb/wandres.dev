function PanelDeMetricas({ activo }: { activo: boolean }) {
  const { data, isFetching } = useObtenerMetricasQuery(undefined, {
    pollingInterval: activo ? 15_000 : 0,
    skipPollingIfUnfocused: true,
    refetchOnReconnect: true,
  });

  return <section aria-busy={isFetching}>{data?.enCola ?? 0} trabajos en cola</section>;
}
