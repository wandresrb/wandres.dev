<For each={pistas()}>
  {(pista, i) => {
    const par = () => i() % 2 === 0;          // deriva del indice-signal
    return (
      <li classList={{ par: par(), impar: !par() }}>
        {i() + 1}. {pista.titulo}
      </li>
    );
  }}
</For>
