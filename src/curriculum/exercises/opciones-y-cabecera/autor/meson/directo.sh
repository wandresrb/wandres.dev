cat > proyecto_config.hpp <<'EOF'
#pragma once
#define PROYECTO_VERSION "1.2.0"
#define IDIOMA "en"
#define MAXIMO 25
#undef METRICAS
EOF
c++ -std=c++23 -O3 -DNDEBUG session.cpp -o session
