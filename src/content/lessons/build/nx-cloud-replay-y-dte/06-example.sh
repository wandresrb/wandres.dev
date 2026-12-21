# Al inicio del pipeline: declara la ejecucion distribuida
nx-cloud start-ci-run --distribute-on="8 linux-medium-js"

# Tus comandos de siempre, ahora repartidos entre los agentes
nx affected -t lint test build
