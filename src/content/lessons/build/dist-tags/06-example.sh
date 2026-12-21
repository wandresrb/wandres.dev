# changesets: entra en el modo prerelease de la linea next
npx changeset pre enter next
npx changeset publish   # cada release sale bajo el dist-tag next
# al cerrar la beta, sal del modo prerelease y vuelve a latest
npx changeset pre exit
