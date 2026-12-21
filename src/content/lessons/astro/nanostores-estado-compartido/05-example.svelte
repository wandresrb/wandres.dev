<!-- Boton.svelte -->
<script>
  import { items, anadir } from '../stores/carrito';
</script>

<button on:click={() => anadir('cafe')}>Añadir café</button>
<p>{$items.length} productos</p>
