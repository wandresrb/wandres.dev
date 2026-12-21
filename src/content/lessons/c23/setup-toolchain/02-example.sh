# Linux (Debian/Ubuntu)
sudo apt install gcc clang gdb valgrind

# macOS: clang viene con las Command Line Tools
xcode-select --install
brew install gcc llvm      # gcc real, además del clang del sistema

# comprueba las versiones (necesitas soporte de C23)
gcc --version    # GCC 14+ para -std=c23 completo
clang --version  # Clang 18+ para -std=c23 completo
