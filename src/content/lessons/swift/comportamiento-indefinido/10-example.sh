swift test -Xswiftc -sanitize=address       # uso tras liberar, doble liberacion, desbordamientos
swift test -Xswiftc -sanitize=thread        # carreras de datos reales en ejecucion
swift build -Xswiftc -enforce-exclusivity=checked   # accesos solapados, tambien optimizado
swift build -Xswiftc -strict-memory-safety  # exige marcar cada expresion insegura
