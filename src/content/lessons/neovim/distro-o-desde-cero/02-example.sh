# tu config de siempre sigue intacta en ~/.config/nvim

# 1) clona el starter de LazyVim en OTRA carpeta de config
git clone https://github.com/LazyVim/starter ~/.config/nvim-lazy
rm -rf ~/.config/nvim-lazy/.git

# 2) arranca Neovim apuntando a esa carpeta
NVIM_APPNAME=nvim-lazy nvim

# 3) ¿quieres que sea cómodo mientras dura el experimento?
alias lvim='NVIM_APPNAME=nvim-lazy nvim'
