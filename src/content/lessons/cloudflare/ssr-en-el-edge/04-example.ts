// sirve del cache al instante, revalida en segundo plano hasta 5 min
return new Response(html, {
  headers: {
    "Content-Type": "text/html",
    "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
  },
});
