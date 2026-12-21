env: {
  schema: {
    LOG_LEVEL: envField.enum({
      context: 'server', access: 'public',
      values: ['debug', 'info', 'warn', 'error'], default: 'info',
    }),
    MAX_UPLOAD_MB: envField.number({ context: 'server', access: 'public', default: 10 }),
  },
}
