# opción portable entre macOS y Linux
curl -s https://get.sdkman.io | bash
sdk install kotlin
sdk install kotlin 2.4.0     # una versión concreta
sdk use kotlin 2.4.0         # solo en esta sesión

# alternativa en macOS
brew install kotlin

# comprobación
kotlinc -version
