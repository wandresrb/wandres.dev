<Index each={temperaturas()}>
  {(t, i) => {
    const alerta = () => t() > 38;            // deriva del valor-signal
    return <li classList={{ alerta: alerta() }}>sensor {i}: {t()}</li>;
  }}
</Index>
