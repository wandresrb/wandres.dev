<!-- Svelte 5: runes; el compilador inserta el rastreo por ti -->
<script>
  let contar = $state(0);
  let doble = $derived(contar * 2);
  function sumar() { contar += 1; }
</script>
