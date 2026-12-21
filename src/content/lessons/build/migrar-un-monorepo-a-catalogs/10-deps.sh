# la instalacion frozen falla si el lockfile no cuadra con los manifiestos
pnpm install --frozen-lockfile
# y una verificacion explicita de desajustes de version
pnpm dlx syncpack list-mismatches
