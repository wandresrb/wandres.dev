# changesets: modo prerelease de la linea next
npx changeset pre enter next
npx changeset publish   # cada release sale bajo el dist-tag next
npx changeset pre exit  # al cerrar la beta, vuelve a latest
