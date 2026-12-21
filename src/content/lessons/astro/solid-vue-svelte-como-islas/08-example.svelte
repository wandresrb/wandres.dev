<!-- Contador.svelte con runas de Svelte 5 -->
<script>
  let n = $state(0);
</script>

<button on:click={() => n++}>Valor: {n}</button>
