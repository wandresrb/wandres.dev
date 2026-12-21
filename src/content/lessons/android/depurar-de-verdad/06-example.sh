# descifrar una traza de pila con el mapa de esa version
retrace mapping.txt traza_ofuscada.txt

# codigo nativo: simbolizar con los simbolos sin desnudar
ndk-stack -sym app/build/intermediates/merged_native_libs/release/out/lib/arm64-v8a \
          -dump traza_nativa.txt
