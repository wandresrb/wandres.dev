<section aria-busy={pending()}>
  {/* el foco del usuario sobrevive porque nada se desmonta */}
  <Resultados datos={datos()} />
  <div aria-live="polite" class="sr-only">
    {pending() ? "Actualizando resultados" : `${datos()?.length ?? 0} resultados`}
  </div>
</section>
