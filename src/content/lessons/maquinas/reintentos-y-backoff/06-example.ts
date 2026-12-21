guards: {
  esTransitorio: ({ event }) => {
    const status = (event as any).error?.status
    return status === undefined || status === 429 || status >= 500
  },
}
