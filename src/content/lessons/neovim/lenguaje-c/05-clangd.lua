return {
  cmd = { "clangd", "--header-insertion=iwyu", "--function-arg-placeholders" },
  init_options = { fallbackFlags = { "-std=c17" } },
}
