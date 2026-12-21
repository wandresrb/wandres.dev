local obj = vim.system({ 'git', 'rev-parse', '--abbrev-ref', 'HEAD' }, { text = true }):wait()
print(obj.code, vim.trim(obj.stdout))
