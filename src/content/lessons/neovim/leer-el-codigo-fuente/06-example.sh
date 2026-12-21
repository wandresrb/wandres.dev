git log -S "nvim_buf_set_extmark" --oneline -- src/nvim/api/extmark.c
git log --follow -p runtime/lua/vim/diagnostic.lua | head -200
git blame -L 120,160 src/nvim/api/buffer.c
