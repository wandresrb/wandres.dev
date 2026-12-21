// Badge.jsx de React
import { useStore } from '@nanostores/react';
import { total } from '../stores/carrito';

export default function Badge() {
  const n = useStore(total);
  return <span class="badge">{n} en el carrito</span>;
}
