# Extraer duraciones y resultados de una ejecucion para alimentar el panel.
xcrun xcresulttool get test-results summary --path resultado.xcresult --format json \
  | jq '{total: .totalTestCount, fallos: .failedTests, duracion: .totalDuration}'

# Ranking de las clases mas lentas, que es la entrada del reparto por particiones.
xcrun xcresulttool get test-results tests --path resultado.xcresult --format json \
  | jq -r '.testNodes[] | "\(.duration)\t\(.name)"' | sort -rn | head -20
