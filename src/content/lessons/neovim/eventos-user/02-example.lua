-- Publicar: quien emite no sabe ni le importa quien escucha
vim.api.nvim_exec_autocmds("User", {
  pattern = "DiosProyectoAbierto",
  data = {
    raiz = vim.fn.getcwd(),
    tipo = "rust",
    momento = vim.uv.hrtime(),
  },
})
