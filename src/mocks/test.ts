import { network } from 'virtual:msw'
import { test as testBase } from 'vitest'

import { handlers } from './handlers'

export const test = testBase.extend<{ network: typeof network }>({
  network: [
    async ({}, use) => {
      const unhandled: Array<string> = []

      network.configure({
        handlers,
        context: { quiet: true },
        onUnhandledFrame: async ({ frame }) => {
          unhandled.push(await frame.getUnhandledMessage())
          // Answer with a network error instead of letting the request through.
          throw new Error('Unhandled request')
        },
      })
      await network.enable()

      await use(network)

      network.resetHandlers()
      if (unhandled.length > 0) {
        throw new Error(`MSW: unhandled requests\n\n${unhandled.join('\n\n')}`)
      }
    },
    { auto: true },
  ],
})
