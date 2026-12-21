# 1) Copia de seguridad de tu config, datos, estado y caché
mv ~/.config/nvim ~/.config/nvim.bak
mv ~/.local/share/nvim ~/.local/share/nvim.bak
mv ~/.local/state/nvim ~/.local/state/nvim.bak
mv ~/.cache/nvim ~/.cache/nvim.bak

# 2) Clona el starter oficial de LazyVim
git clone https://github.com/LazyVim/starter ~/.config/nvim

# 3) Quita el historial git del starter (para hacerlo tuyo)
rm -rf ~/.config/nvim/.git

# 4) Arranca: instalará todo solo
nvim
