export function soloEnBuild(): Plugin {
  return {
    name: 'solo-en-build',
    apply: 'build',
  }
}

export function condicional(): Plugin {
  return {
    name: 'condicional',
    apply(config, { command }) {
      return command === 'build' && !config.build?.ssr
    },
  }
}
