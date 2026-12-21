pnpm --filter "@acme/web..." build      # web y todo de lo que depende
pnpm --filter "...@acme/utils" test      # utils y todo lo que depende de el
pnpm --filter "...[origin/main]" build    # solo lo cambiado desde main
