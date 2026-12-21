emulator -accel-check          # diagnostico en una linea

# Linux: KVM. El usuario debe pertenecer al grupo correspondiente
ls -l /dev/kvm
sudo usermod -aG kvm "$USER"

# arranque en frio cuando el estado guardado se ha corrompido
emulator -avd Pixel8_API36 -no-snapshot-load
emulator -avd Pixel8_API36 -wipe-data
