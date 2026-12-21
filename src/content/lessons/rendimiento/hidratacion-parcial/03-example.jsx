// anadir-al-carrito.jsx
'use client';
import { useState } from 'react';

export function AnadirAlCarrito({ id, precio }) {
  const [enviando, setEnviando] = useState(false);
  return (
    <button
      disabled={enviando}
      onClick={async () => {
        setEnviando(true);
        await fetch('/api/carrito', {
          method: 'POST',
          body: JSON.stringify({ id }),
        });
        setEnviando(false);
      }}
    >
      Anadir por {precio} euros
    </button>
  );
}
